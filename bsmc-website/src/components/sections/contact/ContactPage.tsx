'use client'

import { useState, FormEvent } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'
import MagneticButton from '@/components/ui/MagneticButton'

function InputField({
  label, name, type = 'text', required = false, isRTL,
}: {
  label: string; name: string; type?: string; required?: boolean; isRTL: boolean
}) {
  return (
    <div className="group">
      <label className={cn(
        'block font-mono text-xs tracking-widest text-[#b4b4b4] uppercase mb-2',
        isRTL && 'text-right'
      )}>
        {label} {required && <span className="text-[#63A59F]">*</span>}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        className={cn(
          'w-full bg-transparent border-b border-white/20 pb-3 pt-1',
          'text-white placeholder-white/30 outline-none',
          'focus:border-[#63A59F] transition-colors duration-300',
          isRTL ? 'text-right font-arabic' : ''
        )}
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
    <div>
      <label className={cn(
        'block font-mono text-xs tracking-widest text-[#b4b4b4] uppercase mb-2',
        isRTL && 'text-right'
      )}>
        {label}
      </label>
      <select
        name={name}
        required={required}
        className={cn(
          'w-full bg-[#103D47] border-b border-white/20 pb-3 pt-1',
          'text-white outline-none cursor-pointer',
          'focus:border-[#63A59F] transition-colors duration-300',
          isRTL ? 'text-right font-arabic' : ''
        )}
        defaultValue=""
      >
        <option value="" disabled className="bg-[#103D47]">—</option>
        {options.map(opt => (
          <option key={opt} value={opt} className="bg-[#103D47]">{opt}</option>
        ))}
      </select>
    </div>
  )
}

export default function ContactPage() {
  const { t, isRTL } = useLanguage()
  const c = t.contact
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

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
          preferredDate: data.get('preferredDate'),
          message:       data.get('message'),
        }),
      })
    } finally {
      setLoading(false)
      setSubmitted(true)
    }
  }

  return (
    <>
      {/* Hero */}
      <section className="min-h-[50vh] flex flex-col justify-end pb-16 px-6 md:px-10 pt-32">
        <div className={cn('max-w-7xl', isRTL && 'text-right mr-auto')}>
          <p className="font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-6">
            {c.hero.label}
          </p>
          <h1 className={cn(
            'font-bold leading-[0.9] text-white',
            'text-[clamp(3rem,9vw,9rem)]',
            isRTL ? 'font-arabic' : ''
          )}>
            {c.hero.headline}
          </h1>
        </div>
      </section>

      {/* Main content */}
      <section className="section-padding px-6 md:px-10 border-t border-white/5">
        <div className={cn(
          'max-w-7xl mx-auto grid md:grid-cols-2 gap-16 md:gap-24',
          isRTL && 'direction-rtl'
        )}>
          {/* Left — Info */}
          <div className={cn('flex flex-col gap-10', isRTL && 'items-end text-right')}>
            <div>
              <p className="font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-6">
                {isRTL ? 'معلومات التواصل' : 'Get in touch'}
              </p>
              <a
                href="mailto:info@bsmc.sa"
                className="block text-white text-3xl md:text-4xl font-bold hover:text-[#63A59F] transition-colors duration-300 mb-3"
              >
                info@bsmc.sa
              </a>
              <p className={cn('text-[#b4b4b4]', isRTL ? 'font-arabic' : '')}>
                {c.info.city}
              </p>
            </div>

            {/* Social */}
            <div className={cn(isRTL && 'text-right')}>
              <p className="font-mono text-xs tracking-[0.3em] text-[#63A59F] uppercase mb-4">
                {c.info.socialLabel}
              </p>
              <div className={cn('flex flex-col gap-2', isRTL && 'items-end')}>
                <a
                  href="https://instagram.com/bsmc.mena"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm text-[#b4b4b4] hover:text-white transition-colors duration-300"
                >
                  Instagram — @bsmc.mena
                </a>
              </div>
            </div>

            {/* Tagline */}
            <div className="mt-auto">
              <p className={cn(
                'text-white/30 text-5xl md:text-7xl font-bold leading-none',
                isRTL ? 'font-arabic' : ''
              )}>
                {isRTL ? 'BSMC' : 'BSMC'}
              </p>
            </div>
          </div>

          {/* Right — Form */}
          <div>
            {submitted ? (
              <div className={cn(
                'flex flex-col items-center justify-center h-full gap-6 text-center py-20',
                isRTL && 'items-end text-right'
              )}>
                <div className="w-16 h-16 rounded-full border-2 border-[#63A59F] flex items-center justify-center">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#63A59F" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                </div>
                <p className={cn('text-white text-2xl font-bold', isRTL ? 'font-arabic' : '')}>
                  {c.form.success}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-8">
                <div className="grid grid-cols-2 gap-6">
                  <InputField label={c.form.name}    name="name"    required isRTL={isRTL} />
                  <InputField label={c.form.company} name="company" isRTL={isRTL} />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <InputField label={c.form.phone} name="phone" type="tel"   isRTL={isRTL} />
                  <InputField label={c.form.email} name="email" type="email" required isRTL={isRTL} />
                </div>
                <SelectField
                  label={c.form.service}
                  name="service"
                  options={c.form.serviceOptions}
                  isRTL={isRTL}
                />
                <SelectField
                  label={isRTL ? 'طريقة التواصل المفضلة' : 'Preferred Contact Method'}
                  name="contactMethod"
                  options={isRTL
                    ? ['اتصال هاتفي', 'زيارة مكتبية', 'واتساب', 'بريد إلكتروني']
                    : ['Phone Call', 'Office Visit', 'WhatsApp', 'Email']}
                  isRTL={isRTL}
                />
                <div>
                  <label className={cn(
                    'block font-mono text-xs tracking-widest text-[#b4b4b4] uppercase mb-2',
                    isRTL && 'text-right'
                  )}>
                    {isRTL ? 'الوقت المناسب للتواصل (اختياري)' : 'Best Time to Reach You (optional)'}
                  </label>
                  <input
                    type="text"
                    name="preferredDate"
                    placeholder={isRTL ? 'مثال: الأحد – الثلاثاء، ٩ص – ١٢م' : 'e.g. Sun–Tue, 9 AM – 12 PM'}
                    className={cn(
                      'w-full bg-transparent border-b border-white/20 pb-3 pt-1',
                      'text-white placeholder-white/20 outline-none',
                      'focus:border-[#63A59F] transition-colors duration-300',
                      isRTL ? 'text-right font-arabic' : ''
                    )}
                  />
                </div>
                <div>
                  <label className={cn(
                    'block font-mono text-xs tracking-widest text-[#b4b4b4] uppercase mb-2',
                    isRTL && 'text-right'
                  )}>
                    {c.form.message}
                  </label>
                  <textarea
                    name="message"
                    rows={4}
                    className={cn(
                      'w-full bg-transparent border-b border-white/20 pb-3 pt-1 resize-none',
                      'text-white placeholder-white/30 outline-none',
                      'focus:border-[#63A59F] transition-colors duration-300',
                      isRTL ? 'text-right font-arabic' : ''
                    )}
                  />
                </div>
                <MagneticButton className={cn('self-start', isRTL && 'self-end')}>
                  <button
                    type="submit"
                    disabled={loading}
                    className={cn(
                      'px-10 py-5 rounded-full font-mono font-bold text-sm tracking-widest uppercase',
                      'bg-[#63A59F] text-[#103D47]',
                      'hover:bg-white transition-colors duration-300',
                      'disabled:opacity-50 disabled:cursor-wait'
                    )}
                  >
                    {loading ? '...' : c.form.submit}
                  </button>
                </MagneticButton>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
