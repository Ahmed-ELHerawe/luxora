import { useState } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useStore, SeasonalPrice } from '../../store'

interface Props { hotelId: string; hotelName: string }

export default function DynamicPricingPanel({ hotelId, hotelName }: Props) {
  const { seasonalPrices, addSeasonalPrice, removeSeasonalPrice, hotels } = useStore()
  const hotel = hotels.find(h => h.id === hotelId)
  const myPrices = seasonalPrices.filter(sp => sp.hotelId === hotelId)
  const [open, setOpen] = useState(false)

  const formik = useFormik({
    initialValues: { label: '', startDate: '', endDate: '', pricePerNight: hotel?.pricePerNight || 200 },
    validationSchema: Yup.object({
      label: Yup.string().min(2).required('Required'),
      startDate: Yup.string().required('Required'),
      endDate: Yup.string().required('Required').test('after', 'Must be after start', function(v) {
        return !this.parent.startDate || !v || new Date(v) > new Date(this.parent.startDate)
      }),
      pricePerNight: Yup.number().min(1).required('Required'),
    }),
    onSubmit: (v, { resetForm }) => {
      addSeasonalPrice({ ...v, hotelId })
      resetForm()
      setOpen(false)
    },
  })

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-heading text-lg text-white">Dynamic Pricing</h3>
          <p className="text-ink-500 text-xs mt-0.5">Base: <span className="text-gold-400">${hotel?.pricePerNight}/night</span></p>
        </div>
        <button onClick={() => setOpen(!open)} className="btn-gold text-xs py-2 px-4">+ Add Period</button>
      </div>

      {open && (
        <form onSubmit={formik.handleSubmit} className="bg-ink-800/40 rounded-xl p-4 mb-4 space-y-3 border border-ink-700/50 animate-fade-up">
          <p className="text-white font-semibold text-sm">New Pricing Period</p>
          <div>
            <label className="label">Label</label>
            <input name="label" placeholder="e.g. Summer Peak" value={formik.values.label}
              onChange={formik.handleChange} onBlur={formik.handleBlur} className="input text-sm" />
            {formik.touched.label && formik.errors.label && <p className="error-text">⚠ {formik.errors.label}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Date</label>
              <input type="date" name="startDate" value={formik.values.startDate} onChange={formik.handleChange} className="input text-sm" />
              {formik.touched.startDate && formik.errors.startDate && <p className="error-text">⚠ {formik.errors.startDate}</p>}
            </div>
            <div>
              <label className="label">End Date</label>
              <input type="date" name="endDate" value={formik.values.endDate} onChange={formik.handleChange} className="input text-sm" />
              {formik.touched.endDate && formik.errors.endDate && <p className="error-text">⚠ {formik.errors.endDate}</p>}
            </div>
          </div>
          <div>
            <label className="label">Price per Night ($)</label>
            <input type="number" name="pricePerNight" value={formik.values.pricePerNight}
              onChange={formik.handleChange} className="input text-sm" />
            {formik.values.pricePerNight !== hotel?.pricePerNight && (
              <p className={`text-xs mt-1 ${formik.values.pricePerNight > (hotel?.pricePerNight||0) ? 'text-red-400' : 'text-emerald-400'}`}>
                {formik.values.pricePerNight > (hotel?.pricePerNight||0)
                  ? `▲ +$${formik.values.pricePerNight - (hotel?.pricePerNight||0)} vs base`
                  : `▼ -$${(hotel?.pricePerNight||0) - formik.values.pricePerNight} vs base`}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-gold text-xs py-2">Save Period</button>
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost text-xs">Cancel</button>
          </div>
        </form>
      )}

      {myPrices.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-3xl mb-2">🏷</p>
          <p className="text-ink-500 text-sm">No seasonal pricing set</p>
          <p className="text-ink-600 text-xs mt-1">Add a period to override the base price</p>
        </div>
      ) : (
        <div className="space-y-2">
          {myPrices.map(sp => {
            const isActive = new Date(sp.startDate) <= new Date() && new Date() <= new Date(sp.endDate)
            const isUpcoming = new Date(sp.startDate) > new Date()
            return (
              <div key={sp.label} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${isActive ? 'border-gold-400/40 bg-gold-400/8' : 'border-ink-700/50 bg-ink-800/30'}`}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-white text-sm font-medium">{sp.label}</p>
                    {isActive && <span className="badge-gold text-[9px]">● ACTIVE</span>}
                    {isUpcoming && <span className="badge-ink text-[9px]">Upcoming</span>}
                  </div>
                  <p className="text-ink-500 text-xs">{sp.startDate} → {sp.endDate}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                  <div className="text-right">
                    <p className="text-gold-400 font-semibold">${sp.pricePerNight}</p>
                    <p className="text-ink-600 text-[10px]">per night</p>
                  </div>
                  <button onClick={() => removeSeasonalPrice(hotelId, sp.label)}
                    className="p-1.5 rounded-lg hover:bg-red-500/20 text-ink-500 hover:text-red-400 transition-all">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
