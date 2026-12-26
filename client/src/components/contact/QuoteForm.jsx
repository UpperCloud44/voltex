import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import Button from '../ui/Button.jsx';
import { Icon } from '../ui/Icons.jsx';
import { useSearchParams } from 'react-router-dom';
import { useApi } from '../../hooks/useApi.js';
import { contentApi } from '../../services/contentApi.js';
import { LoadingBlock } from '../ui/AsyncState.jsx';
import { EMPTY_QUOTE, todayIso, validateQuote } from '../../utils/validators.js';
import { createServiceRequest } from '../../services/requestsApi.js';
import { ApiError } from '../../services/apiClient.js';
import { useToast } from '../../context/ToastContext.jsx';
import { cn } from '../../utils/cn.js';
import { COUNTRIES, buildInternationalPhone } from '../../data/countries.js';

const FIELD_BASE =
  'w-full rounded-xl border bg-bg/60 px-4 py-3.5 text-[15px] text-text placeholder:text-text-muted/50 transition focus:border-accent focus:outline-none focus:shadow-glow';

function Field({ label, error, required, children, htmlFor, hint, className }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label htmlFor={htmlFor} className="text-[12px] font-medium uppercase tracking-[0.14em] text-text-muted">
        {label}
        {required && <span className="text-accent"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-text-muted/80">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

// initialService: slug услуги, выбранной заранее (например, из карточки). Иначе берётся из ?service=.
// onSuccess: вызывается после успешной отправки (нужно для попапа).
export default function QuoteForm({ initialService, onSuccess, compact = false }) {
  const [searchParams] = useSearchParams();
  const services = useApi(() => contentApi.getServices(), []);
  const serviceOptions = services.data?.data ?? [];
  const serviceSlugs = serviceOptions.map((s) => s.slug);
  const [values, setValues] = useState(() => ({ ...EMPTY_QUOTE, serviceType: initialService || searchParams.get('service') || '' }));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null); // { reference }
  const formRef = useRef(null);
  const toast = useToast();
  const { user } = useAuth();

  // Для вошедшего клиента имя и email подставляются автоматически (можно поправить).
  useEffect(() => {
    if (!user) return;
    setValues((v) => ({ ...v, clientName: v.clientName || user.name, email: v.email || user.email }));
  }, [user]);

  const setField = (name) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((err) => ({ ...err, [name]: undefined }));
  };

  const focusFirstError = (errs) => {
    const first = Object.keys(errs)[0];
    if (first) formRef.current?.querySelector(`[name="${first}"]`)?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    // Honeypot: real users never fill this field. Pretend success without sending.
    if (values.website) {
      setSuccess({ reference: 'VX-PENDING' });
      return;
    }

    const clientErrors = validateQuote(values, serviceSlugs);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) {
      focusFirstError(clientErrors);
      toast.error('Исправьте подсвеченные поля.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        clientName: values.clientName.trim(),
        email: values.email.trim(),
        phone: buildInternationalPhone(values.phoneCountry, values.phone),
        serviceType: values.serviceType,
        address: values.address.trim(),
        description: values.description.trim(),
        preferredDate: values.preferredDate || undefined,
        consentGiven: values.consentGiven,
      };
      const res = await createServiceRequest(payload);
      setSuccess({ reference: res?.data?.reference });
      setValues(EMPTY_QUOTE);
      setErrors({});
      toast.success('Спасибо! Заявка отправлена. Мы свяжемся с вами в ближайшее время.');
      onSuccess?.(res);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && Array.isArray(err.details)) {
        const serverErrors = {};
        err.details.forEach((d) => {
          if (d.field) serverErrors[d.field] = d.message;
        });
        setErrors(serverErrors);
        focusFirstError(serverErrors);
        toast.error('Проверьте подсвеченные поля.');
      } else if (err instanceof ApiError && err.status === 429) {
        toast.error('Слишком много запросов. Подождите несколько минут и попробуйте снова.');
      } else {
        toast.error(err.message || 'Что-то пошло не так. Ваши данные сохранены — попробуйте ещё раз.', {
          duration: 7000,
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (services.loading) return <LoadingBlock rows={1} />;

  if (success) {
    return (
      <div className="surface flex flex-col items-start gap-6 p-10 md:p-14" role="status">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-accent/50 text-accent shadow-glow">
          <Icon name="check" className="h-7 w-7" />
        </span>
        <h3 className="font-serif text-4xl">Заявка получена</h3>
        <p className="max-w-lg text-[15px] leading-relaxed text-text-muted">
          Спасибо, что выбрали VOLTEX. Наша команда рассмотрит заявку и свяжется с вами в течение одного
          рабочего дня.
          {success.reference && success.reference !== 'VX-PENDING' && (
            <>
              {' '}
              Your reference number is <span className="font-medium text-accent">{success.reference}</span>.
            </>
          )}
        </p>
        <Button variant="outline" onClick={() => setSuccess(null)}>
          Отправить ещё одну заявку
        </Button>
      </div>
    );
  }

  const inputClass = (name) =>
    cn(FIELD_BASE, errors[name] ? 'border-red-500/60' : 'border-white/[0.12]');

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className={compact ? 'grid gap-6 md:grid-cols-2' : 'surface grid gap-7 p-7 md:grid-cols-2 md:p-12'}
    >
      <Field label="Имя и фамилия" htmlFor="clientName" required error={errors.clientName}>
        <input
          id="clientName"
          name="clientName"
          autoComplete="name"
          value={values.clientName}
          onChange={setField('clientName')}
          placeholder="Иван Петров"
          className={inputClass('clientName')}
          aria-invalid={!!errors.clientName}
        />
      </Field>

      <Field label="Эл. почта" htmlFor="email" required error={errors.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={setField('email')}
          placeholder="ivan@example.com"
          className={inputClass('email')}
          aria-invalid={!!errors.email}
        />
      </Field>

      <Field label="Телефон" htmlFor="phone" required error={errors.phone} className="md:col-span-2" hint="Выберите страну и введите номер без кода.">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <div className="w-full shrink-0 sm:w-40">
          <select
            id="phoneCountry"
            name="phoneCountry"
            aria-label="Код страны"
            value={values.phoneCountry}
            onChange={setField('phoneCountry')}
            className={cn(inputClass('phoneCountry'), 'px-3')}
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} +{c.dial} {c.name}
              </option>
            ))}
          </select>
          </div>
          <div className="min-w-0 flex-1">
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel-national"
            inputMode="tel"
            value={values.phone}
            onChange={setField('phone')}
            placeholder="999 123-45-67"
            className={inputClass('phone')}
            aria-invalid={!!errors.phone}
          />
          </div>
        </div>
      </Field>

      <Field label="Тип услуги" htmlFor="serviceType" required error={errors.serviceType}>
        <select
          id="serviceType"
          name="serviceType"
          value={values.serviceType}
          onChange={setField('serviceType')}
          className={cn(inputClass('serviceType'), 'appearance-none bg-[length:12px] bg-[right_1.1rem_center] bg-no-repeat')}
          aria-invalid={!!errors.serviceType}
        >
          <option value="">Выберите услугу…</option>
          {serviceOptions.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.title}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Адрес объекта" htmlFor="address" required error={errors.address} >
        <input
          id="address"
          name="address"
          autoComplete="street-address"
          value={values.address}
          onChange={setField('address')}
          placeholder="Улица, город, почтовый индекс"
          className={inputClass('address')}
          aria-invalid={!!errors.address}
        />
      </Field>

      <Field label="Желаемая дата" htmlFor="preferredDate" error={errors.preferredDate} hint="Необязательно.">
        <input
          id="preferredDate"
          name="preferredDate"
          type="date"
          min={todayIso()}
          value={values.preferredDate}
          onChange={setField('preferredDate')}
          className={inputClass('preferredDate')}
          aria-invalid={!!errors.preferredDate}
        />
      </Field>

      <div className="md:col-span-2">
        <Field label="Опишите проблему или проект" htmlFor="description" required error={errors.description}>
          <textarea
            id="description"
            name="description"
            rows={5}
            value={values.description}
            onChange={setField('description')}
            placeholder="Что нужно сделать? Какие есть неисправности, сроки или особенности доступа?"
            className={cn(inputClass('description'), 'resize-y')}
            aria-invalid={!!errors.description}
          />
        </Field>
      </div>

      {/* Honeypot for bots: hidden from people and screen readers */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Сайт</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={setField('website')} />
      </div>

      <div className="md:col-span-2">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-text-muted">
          <input
            type="checkbox"
            name="consentGiven"
            checked={values.consentGiven}
            onChange={setField('consentGiven')}
            className="mt-1 h-4 w-4 shrink-0 rounded border-white/30 bg-bg accent-[#FF6A24]"
            aria-invalid={!!errors.consentGiven}
          />
          <span>
            Я согласен, что VOLTEX может обрабатывать мои персональные данные для ответа на заявку, как описано в
            политике конфиденциальности. <span className="text-accent">*</span>
          </span>
        </label>
        {errors.consentGiven && (
          <p role="alert" className="mt-2 text-xs text-red-400">
            {errors.consentGiven}
          </p>
        )}
      </div>

      <div className="flex flex-col items-start gap-4 md:col-span-2 md:flex-row md:items-center md:justify-between">
        <p className="text-xs text-text-muted">Поля, отмеченные *, обязательны.</p>
        <Button type="submit" size="lg" disabled={submitting} arrow={!submitting}>
          {submitting ? 'Отправка…' : 'Отправить заявку'}
        </Button>
      </div>
    </form>
  );
}
