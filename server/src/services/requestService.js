import { ValidationError } from '../errors/AppError.js';
import { contentRepository } from '../repositories/contentRepository.js';
import { requestRepository } from '../repositories/requestRepository.js';
import { generateReference } from '../utils/reference.js';
import { logger } from '../utils/logger.js';

const MAX_REFERENCE_ATTEMPTS = 5;

export const requestService = {
  // Accepts a public quote request. Returns { reference, status }.
  async create(input, meta = {}) {
    // Bots that fill the honeypot get a generic success without anything being stored.
    if (input.website) {
      logger.warn({ ip: meta.ip }, 'Honeypot triggered, request discarded');
      return { reference: 'VX-RECEIVED', status: 'NEW' };
    }

    const service = await contentRepository.findServiceBySlug(input.serviceType);
    if (!service || !service.isPublished) {
      throw new ValidationError([{ field: 'serviceType', message: 'Неизвестная услуга.' }]);
    }

    const reference = await this._uniqueReference();
    const record = await requestRepository.create({
      reference,
      clientName: input.clientName,
      email: input.email,
      phone: input.phone,
      serviceId: service.id,
      address: input.address,
      description: input.description,
      preferredDate: input.preferredDate ? new Date(`${input.preferredDate}T00:00:00.000Z`) : null,
      consentGiven: true,
      consentAt: new Date(),
      ipAddress: meta.ip ?? null,
      userAgent: meta.userAgent ? String(meta.userAgent).slice(0, 255) : null,
      userId: meta.userId ?? null,
    });

    // Log the id and reference only: no personal data in logs.
    logger.info({ requestId: record.id, reference: record.reference }, 'Service request received');
    return { reference: record.reference, status: record.status };
  },

  async _uniqueReference() {
    for (let i = 0; i < MAX_REFERENCE_ATTEMPTS; i += 1) {
      const reference = generateReference();
      if (!(await requestRepository.findByReference(reference))) return reference;
    }
    throw new Error('Не удалось создать уникальный номер заявки');
  },
};
