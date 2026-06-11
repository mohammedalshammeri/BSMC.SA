'use client'

import { useState, FormEvent } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

function InputField({
  label, name, type = 'text', required = false, isRTL, placeholder
}: {
  label: string; name: string; type?: string; required?: boolean; isRTL: boolean; placeholder?: string
}) {
  return (
    <div className="group w-full">
      <label className={cn('form-label block')}>
        {label} {required && <span className="text-[var(--bsmc-modern-teal)] text-lg">*</span>}
      </label>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        required={required}
        className={cn('input-field', isRTL && 'font-arabic')}
      />
    </div>
  )
}

function SelectField({
  label, name, options, required = false, isRTL,
}: {
  label: string; name: string; options: string[]; required?: boolean; isRTL: boolean
}) {
  return (
    <div className="group w-full">
      <label className={cn('form-label block')}>
        {label} {required && <span className="text-[var(--bsmc-modern-teal)] text-lg">*</span>}
      </label>
      <select
        name={name}
        required={required}
        className={cn('input-field cursor-pointer appearance-none', isRTL && 'font-arabic')}
        defaultValue=""
      >
        <option value="" disabled>— {isRTL ? 'اختر...' : 'Select...'} —</option>
        {options.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  )
}

export default function ContactPageContent() {
  const { t, isRTL } = useLanguage()
  const c = t.contact
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  
  // Custom states for interactive round-pill selectors (optional & luxurious UX)
  const [preferredTime, setPreferredTime] = useState<string>('')
  const [responseWindow, setResponseWindow] = useState<string>('')

  const timeOptions = isRTL
    ? ['صباحاً (٩ – ١٢ص)', 'ظهراً (١٢ – ٣م)', 'عصراً (٣ – ٦م)', 'مساءً (٦ – ٩م)', 'أي وقت مناسب']
    : ['Morning (9 – 12)', 'Noon (12 – 3 PM)', 'Afternoon (3 – 6 PM)', 'Evening (6 – 9 PM)', 'Anytime']

  const responseOptions = isRTL
    ? ['خلال ٢٤ ساعة', 'خلال ٢ – ٣ أيام', 'خلال أسبوع', 'لا يوجد موعد محدد']
    : ['Within 24 hours', 'Within 2 – 3 days', 'Within a week', 'No specific deadline']

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const data = new FormData(e.currentTarget)
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:          data.get('name'),
          company:       data.get('company'),
          phone:         data.get('phone'),
          email:         data.get('email'),
          service:       data.get('service'),
          contactMethod: data.get('contactMethod'),
          preferredDate: preferredTime || 'Anytime/أي وقت مناسب',
          responseWindow: responseWindow || 'No specific deadline/لا يوجد موعد محدد',
          message:       data.get('message'),
        }),
      })
    } finally {
      setLoading(false)
      setSubmitted(true)
    }
  }

  return (
    <main className="bsmc-premium-bg min-h-screen text-[var(--bsmc-charcoal)]">
      {/* Hero */}
      <section className="bsmc-hero-shell relative pt-44 md:pt-52 pb-20 px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 overflow-hidden">
        {/* Glow */}
        <div
         className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle_at_center,var(--color-accent-glow),transparent_70%)] pointer-events-none opacity-50" />
        
        <div
          className="relative z-10 mx-auto"
          style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' , marginTop:'500px', marginBottom:'500px' }}
        >
          <p className="bsmc-kicker mb-6">
            {c.hero.label}
          </p>
          <h1 className={cn(
            'font-black bsmc-light-title-gradient leading-[1.3] py-2 md:py-3',
            'text-[clamp(2.4rem,6vw,5.5rem)]',
            isRTL ? 'font-arabic tracking-normal' : 'font-sans'
          )}>
            {c.hero.headline}
          </h1>
        </div>
      </section>

      {/* Main content */}
      <section className="py-24">
        <div className={cn(
          'mx-auto grid lg:grid-cols-12 gap-16 lg:gap-24',
          isRTL && ''
        )} style={{ width: 'min(calc(100% - clamp(2rem, 7vw, 8rem)), 78rem)', marginLeft: 'auto', marginRight: 'auto' , marginTop:'200px', marginBottom:'200px' }}>
          {/* Left — Info (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-14">
            <div>
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[var(--bsmc-modern-teal)] mb-6">
                {isRTL ? 'التواصل المباشر' : 'Get in touch'}
              </p>
              <a
                href="mailto:info@bsmc.sa"
                className="block text-[var(--bsmc-deep-teal)] text-3xl font-bold hover:text-[var(--bsmc-modern-teal)] transition-colors duration-300 mb-3"
              >
                info@bsmc.sa
              </a>
              <p className={cn('text-[var(--bsmc-charcoal)]/70 text-lg', isRTL ? 'font-arabic' : '')}>
                {c.info.city}
              </p>
            </div>

            {/* Social */}
            <div>
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[var(--bsmc-modern-teal)] mb-4">
                {c.info.socialLabel}
              </p>
              <div className="flex flex-col gap-2">
                <a
                  href="https://instagram.com/bsmc.mena"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm text-[var(--bsmc-charcoal)]/80 font-medium hover:text-[var(--bsmc-deep-teal)] transition-colors duration-300"
                >
                  Instagram — @bsmc.mena
                </a>
                <a
                  href="https://linkedin.com/company/bsmcosa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm text-[var(--bsmc-charcoal)]/80 font-medium hover:text-[var(--bsmc-deep-teal)] transition-colors duration-300"
                >
                  LinkedIn — BSMC
                </a>
              </div>
            </div>

            <div>
               <p className="font-mono text-xs font-bold tracking-[0.2em] text-[var(--bsmc-modern-teal)] mb-4">
                 {isRTL ? 'ساعات العمل' : 'Working Hours'}
               </p>
               <p className={cn("text-[var(--bsmc-charcoal)]/80 leading-relaxed", isRTL && 'font-arabic')}>
                 {isRTL ? 'الأحد – الخميس' : 'Sun – Thu'}<br/>
                 {isRTL ? '٩:٠٠ صباحاً – ٥:٠٠ مساءً' : '9:00 AM – 5:00 PM'}
               </p>
            </div>
          </div>

          {/* Right — Form (8 cols) */}
          <div className={cn('lg:col-span-8 panel-card relative overflow-hidden')}>
            {/* Soft background line in card */}
            <div className="absolute top-0 right-0 w-64 h-1 bg-[var(--bsmc-modern-teal)]/20" />
            <h2 className={cn('text-2xl md:text-3xl font-bold text-[var(--bsmc-deep-teal)] mb-8', isRTL && 'font-arabic')}>
              {isRTL ? 'شاركنا تفاصيل احتياجك' : 'Share your project brief'}
            </h2>

            {submitted ? (
              <div className="text-center py-20 bg-[var(--bsmc-soft-teal)]/10 rounded-2xl border border-[var(--bsmc-soft-teal)]">
                <p className="text-[var(--bsmc-deep-teal)] text-2xl font-bold mb-4">
                  {isRTL ? 'تم الإرسال بنجاح' : 'Message received.'}
                </p>
                <p className="text-[var(--bsmc-charcoal)]/80">
                  {isRTL ? 'سيتواصل معك فريقنا قريباً.' : 'Our team will be in touch shortly.'}
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-8 btn-outline px-6 py-2 rounded-lg"
                >
                  {isRTL ? 'إرسال رسالة أخرى' : 'Send another message'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-8">
                {/* Name & Company Grid */}
                <div className="grid-app md:grid-cols-2 lg:grid-cols-2 gap-6">
                  <InputField
                    label={c.form.name}
                    name="name"
                    required
                    isRTL={isRTL}
                    placeholder={isRTL ? 'الاسم بالكامل' : 'Full Name'}
                  />
                  <InputField
                    label={c.form.company}
                    name="company"
                    isRTL={isRTL}
                    placeholder={isRTL ? 'اسم المنشأة' : 'Company Name'}
                  />
                </div>

                {/* Email & Phone Grid */}
                <div className="grid-app md:grid-cols-2 lg:grid-cols-2 gap-6">
                   <InputField
                    label={c.form.email}
                    name="email"
                    type="email"
                    required
                    isRTL={isRTL}
                    placeholder={isRTL ? 'البريد الإلكتروني للعمل' : 'Work Email'}
                  />
                  <InputField
                    label={c.form.phone}
                    name="phone"
                    required
                    isRTL={isRTL}
                    placeholder={isRTL ? 'المسمى الوظيفي أو رقم الجوال' : 'Phone Number'}
                  />
                </div>

                <div className="grid-app md:grid-cols-2 lg:grid-cols-2 gap-6">
                  <SelectField
                    label={c.form.service}
                    name="service"
                    required
                    isRTL={isRTL}
                    options={c.form.serviceOptions}
                  />
                  <SelectField
                    label={isRTL ? 'طريقة التواصل المفضلة' : 'Preferred contact method'}
                    name="contactMethod"
                    required
                    isRTL={isRTL}
                    options={isRTL ? ['مكالمة هاتفية', 'بريد إلكتروني', 'اجتماع (Zoom/Teams)', 'وتساب'] : ['Phone Call', 'Email', 'Meeting (Zoom/Teams)', 'WhatsApp']}
                  />
                </div>

                <div className="flex flex-col md:flex-row gap-6">
                  {/* Preferred Time (Optional, Luxury Circular Buttons) */}
                  <div className="w-full md:w-1/2">
                    <label className={cn('form-label block mb-3')}>
                      {isRTL ? 'الوقت المناسب للتواصل (اختياري)' : 'Best Time to Reach You (optional)'}
                    </label>
                    <div className="flex flex-wrap gap-2.5">
                      {timeOptions.map((opt) => {
                        const isSel = preferredTime === opt
                        return (
                          <button
                            type="button"
                            key={opt}
                            onClick={() => setPreferredTime(isSel ? '' : opt)}
                            className={cn(
                              'px-4 py-2.5 rounded-full border text-xs font-bold transition-all duration-300',
                              isRTL && 'font-arabic',
                              isSel
                                ? 'border-[var(--bsmc-deep-teal)] bg-[var(--bsmc-deep-teal)] text-white shadow-[0_6px_15px_rgba(12,46,54,0.15)]'
                                : 'border-[var(--bsmc-soft-teal)] text-[var(--bsmc-charcoal)]/75 bg-white hover:border-[var(--bsmc-deep-teal)] hover:text-[var(--bsmc-deep-teal)] hover:bg-[var(--bsmc-soft-teal)]/10'
                            )}
                          >
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Response Window Selector */}
                  <div className="w-full md:w-1/2">
                    <label className={cn('form-label block mb-3')}>
                      {isRTL ? 'عدد أيام الاستجابة المتوقعة' : 'Expected response window'}
                    </label>
                    <div className="flex flex-wrap gap-2.5">
                      {responseOptions.map((opt) => {
                        const isSel = responseWindow === opt
                        return (
                          <button
                            type="button"
                            key={opt}
                            onClick={() => setResponseWindow(isSel ? '' : opt)}
                            className={cn(
                              'px-4 py-2.5 rounded-full border text-xs font-bold transition-all duration-300',
                              isRTL && 'font-arabic',
                              isSel
                                ? 'border-[var(--bsmc-deep-teal)] bg-[var(--bsmc-deep-teal)] text-white shadow-[0_6px_15px_rgba(12,46,54,0.15)]'
                                : 'border-[var(--bsmc-soft-teal)] text-[var(--bsmc-charcoal)]/75 bg-white hover:border-[var(--bsmc-deep-teal)] hover:text-[var(--bsmc-deep-teal)] hover:bg-[var(--bsmc-soft-teal)]/10'
                            )}
                          >
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>

                <div className="group w-full">
                  <label className={cn('form-label block')}>
                    {c.form.message} <span className="text-[var(--bsmc-modern-teal)] text-lg">*</span>
                  </label>
                  <textarea
                    name="message"
                    required
                    placeholder={isRTL ? 'بم يمكننا مساعدتك؟' : 'How can we partner with you?'}
                    className={cn('textarea-field', isRTL && 'font-arabic')}
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full md:w-auto px-12 py-4"
                  >
                    {loading ? (isRTL ? 'جاري الإرسال...' : 'Sending...') : c.form.submit}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
