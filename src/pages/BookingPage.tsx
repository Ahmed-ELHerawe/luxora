import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useStore } from '../store'
import { BookingFormValues } from '../types'
import { Coupon } from '../store'
import CouponInput from '../components/booking/CouponInput'

const steps = ['Stay Details', 'Guest Info', 'Payment', 'Confirm']
const stepFields: (keyof BookingFormValues)[][] = [
  ['checkIn','checkOut','guests','roomTypeId','specialRequests'],
  ['firstName','lastName','email','phone'],
  ['cardNumber','cardName','cardExpiry','cardCVC'],
  [],
]
const schema = Yup.object({
  firstName: Yup.string().min(2).required('Required'),
  lastName:  Yup.string().min(2).required('Required'),
  email:     Yup.string().email('Invalid email').required('Required'),
  phone:     Yup.string().matches(/^[+]?[\d\s\-()+]{8,}$/, 'Invalid phone').required('Required'),
  checkIn:   Yup.string().required('Required'),
  checkOut:  Yup.string().required('Required').test('after','Must be after check-in',function(v){return !this.parent.checkIn||!v||new Date(v)>new Date(this.parent.checkIn)}),
  guests:    Yup.number().min(1).max(10).required(),
  roomTypeId:Yup.string().required('Select a room'),
  specialRequests: Yup.string(),
  cardNumber: Yup.string().matches(/^\d{16}$/,'Must be 16 digits').required('Required'),
  cardName:   Yup.string().min(3).required('Required'),
  cardExpiry: Yup.string().matches(/^\d{2}\/\d{2}$/,'MM/YY format').required('Required'),
  cardCVC:    Yup.string().matches(/^\d{3,4}$/,'3-4 digits').required('Required'),
})

export default function BookingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { hotels, addBooking, currentUser, getPriceForDate } = useStore()
  const [step, setStep] = useState(0)
  const [done, setDone] = useState<any>(null)
  const [coupon, setCoupon] = useState<Coupon | null>(null)

  const hotel = hotels.find(h => h.id === id)
  const today = new Date().toISOString().split('T')[0]

  const formik = useFormik<BookingFormValues>({
    initialValues: {
      firstName: currentUser?.name.split(' ')[0]||'', lastName: currentUser?.name.split(' ').slice(1).join(' ')||'',
      email: currentUser?.email||'', phone: currentUser?.phone||'',
      checkIn:'', checkOut:'', guests:2, roomTypeId:'', specialRequests:'',
      cardNumber:'', cardName:'', cardExpiry:'', cardCVC:'',
    },
    validationSchema: schema, validateOnChange: true,
    onSubmit: (v) => {
      if (!hotel||!currentUser) return
      const booking = addBooking(hotel, v, coupon?.discount||0)
      setDone(booking)
      setStep(4)
    },
  })

  const nextStep = async () => {
    const fields = stepFields[step]
    await formik.setTouched(Object.fromEntries(fields.map(f=>[f,true])))
    const errors = await formik.validateForm()
    if (!fields.some(f => errors[f])) setStep(s=>s+1)
  }

  if (!hotel) return <div className="min-h-screen flex items-center justify-center"><div className="text-center"><p className="text-5xl mb-4">🏨</p><h2 className="font-heading text-2xl text-white mb-4">Hotel not found</h2><button onClick={()=>navigate('/hotels')} className="btn-gold">Back</button></div></div>
  if (!currentUser) { navigate('/auth'); return null }

  const nights = formik.values.checkIn&&formik.values.checkOut ? Math.max(1,Math.round((new Date(formik.values.checkOut).getTime()-new Date(formik.values.checkIn).getTime())/86400000)) : 1
  const room = hotel.rooms.find(r=>r.id===formik.values.roomTypeId)
  const sp = getPriceForDate(hotel.id, formik.values.checkIn)
  const nightly = sp ?? (hotel.pricePerNight+(room?.priceExtra||0))
  const subtotal = nightly * nights
  const afterCoupon = coupon ? subtotal * (1 - coupon.discount/100) : subtotal
  const taxes = Math.round(afterCoupon * 0.15)
  const total = Math.round(afterCoupon + taxes)

  const F = ({ name, label, type='text', placeholder='', children }: any) => {
    const err=(formik.errors as any)[name], touched=(formik.touched as any)[name]
    return (
      <div>
        <label className="label">{label}</label>
        {children||<input type={type} name={name} placeholder={placeholder} min={type==='date'?today:undefined}
          value={(formik.values as any)[name]} onChange={formik.handleChange} onBlur={formik.handleBlur}
          className={`input ${touched&&err?'input-error':''}`} />}
        {touched&&err&&<p className="error-text">⚠ {err}</p>}
      </div>
    )
  }

  if (step===4&&done) return (
    <div className="min-h-screen pt-16 flex items-center justify-center px-6">
      <div className="max-w-lg w-full text-center animate-fade-up">
        <div className="w-20 h-20 rounded-full bg-emerald-400/20 border-2 border-emerald-400/40 flex items-center justify-center text-4xl mx-auto mb-6">✓</div>
        <h1 className="font-heading text-4xl text-white mb-2">Booking Submitted!</h1>
        <p className="text-ink-400 mb-8 text-sm">Awaiting hotel confirmation.</p>
        <div className="card p-6 text-left mb-6 space-y-3 text-sm">
          {[['Booking ID',done.id],['Hotel',hotel.name],['Guest',`${formik.values.firstName} ${formik.values.lastName}`],['Check In',formik.values.checkIn],['Check Out',formik.values.checkOut],['Nights',nights]].map(([k,v])=>(
            <div key={k as string} className="flex justify-between"><span className="text-ink-400">{k}</span><span className="text-white font-medium">{v}</span></div>
          ))}
          {coupon && <div className="flex justify-between text-emerald-400"><span>Coupon ({coupon.code})</span><span>-{coupon.discount}%</span></div>}
          <div className="flex justify-between font-semibold text-base pt-2 border-t border-ink-800"><span className="text-white">Total</span><span className="text-gradient">${total}</span></div>
        </div>
        <div className="flex gap-3 justify-center flex-wrap">
          <button onClick={()=>navigate(`/email/${done.id}`)} className="btn-outline text-sm">📧 View Email</button>
          <button onClick={()=>navigate('/bookings')} className="btn-gold">View Bookings</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen pt-16 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <button onClick={()=>step>0?setStep(s=>s-1):navigate(-1)} className="flex items-center gap-2 text-ink-400 hover:text-gold-400 text-sm mb-6 transition-colors">← Back</button>

        {/* Stepper */}
        <div className="flex items-center mb-10 overflow-x-auto scrollbar-hide">
          {steps.map((s,i) => (
            <div key={s} className="flex items-center flex-shrink-0">
              <div className={`flex items-center gap-2 ${i<=step?'text-gold-400':'text-ink-600'}`}>
                <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${i<step?'bg-gold-400 border-gold-400 text-ink-950':i===step?'border-gold-400 text-gold-400':'border-ink-700 text-ink-600'}`}>
                  {i<step?'✓':i+1}
                </div>
                <span className="text-xs font-medium hidden sm:block">{s}</span>
              </div>
              {i<steps.length-1 && <div className={`h-px w-8 sm:w-16 mx-2 flex-shrink-0 transition-all ${i<step?'bg-gold-400':'bg-ink-800'}`} />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={formik.handleSubmit}>
              {step===0&&(
                <div className="card p-6 space-y-4 animate-fade-up">
                  <h2 className="font-heading text-2xl text-white">Stay Details</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <F name="checkIn" label="Check In" type="date" />
                    <F name="checkOut" label="Check Out" type="date" />
                    <F name="guests" label="Guests">
                      <select name="guests" value={formik.values.guests} onChange={formik.handleChange} className="input">
                        {[1,2,3,4,5,6].map(n=><option key={n} value={n} className="bg-ink-800">{n} Guest{n>1?'s':''}</option>)}
                      </select>
                    </F>
                    <F name="roomTypeId" label="Room Type">
                      <select name="roomTypeId" value={formik.values.roomTypeId} onChange={formik.handleChange} onBlur={formik.handleBlur}
                        className={`input ${formik.touched.roomTypeId&&formik.errors.roomTypeId?'input-error':''}`}>
                        <option value="" className="bg-ink-800">Select room...</option>
                        {hotel.rooms.map(r=><option key={r.id} value={r.id} className="bg-ink-800">{r.name} (+${r.priceExtra})</option>)}
                      </select>
                      {formik.touched.roomTypeId&&formik.errors.roomTypeId&&<p className="error-text">⚠ {formik.errors.roomTypeId}</p>}
                    </F>
                  </div>
                  <F name="specialRequests" label="Special Requests (optional)">
                    <textarea name="specialRequests" rows={3} value={formik.values.specialRequests} onChange={formik.handleChange} className="input resize-none" placeholder="Any special requests..." />
                  </F>
                  {/* Coupon here */}
                  <CouponInput appliedCoupon={coupon} onApply={setCoupon} />
                </div>
              )}
              {step===1&&(
                <div className="card p-6 space-y-4 animate-fade-up">
                  <h2 className="font-heading text-2xl text-white">Guest Information</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <F name="firstName" label="First Name" placeholder="John" />
                    <F name="lastName" label="Last Name" placeholder="Smith" />
                    <F name="email" label="Email" type="email" placeholder="john@example.com" />
                    <F name="phone" label="Phone" type="tel" placeholder="+1 234 567 8900" />
                  </div>
                </div>
              )}
              {step===2&&(
                <div className="card p-6 space-y-4 animate-fade-up">
                  <h2 className="font-heading text-2xl text-white">Payment</h2>
                  <div className="flex items-center gap-3 p-3 bg-emerald-400/10 border border-emerald-400/20 rounded-xl">
                    <span className="text-emerald-400">🔒</span>
                    <p className="text-emerald-300 text-xs">256-bit SSL encrypted. Your payment is secure.</p>
                  </div>
                  <F name="cardNumber" label="Card Number" placeholder="1234567890123456" />
                  <F name="cardName" label="Name on Card" placeholder="JOHN SMITH" />
                  <div className="grid grid-cols-2 gap-4">
                    <F name="cardExpiry" label="Expiry" placeholder="MM/YY" />
                    <F name="cardCVC" label="CVC" placeholder="123" />
                  </div>
                </div>
              )}
              {step===3&&(
                <div className="card p-6 space-y-4 animate-fade-up">
                  <h2 className="font-heading text-2xl text-white">Review & Confirm</h2>
                  <div className="space-y-2">
                    {[['Hotel',hotel.name],['Room',hotel.rooms.find(r=>r.id===formik.values.roomTypeId)?.name||'—'],['Guest',`${formik.values.firstName} ${formik.values.lastName}`],['Check In',formik.values.checkIn||'—'],['Check Out',formik.values.checkOut||'—'],['Nights',String(nights)]].map(([k,v])=>(
                      <div key={k} className="flex justify-between py-2 border-b border-ink-800/50 text-sm"><span className="text-ink-400">{k}</span><span className="text-white">{v}</span></div>
                    ))}
                    {coupon&&<div className="flex justify-between py-2 text-sm text-emerald-400"><span>Coupon ({coupon.code})</span><span>-{coupon.discount}%</span></div>}
                    <div className="flex justify-between py-2 text-base font-semibold"><span className="text-white">Total</span><span className="text-gradient">${total}</span></div>
                  </div>
                </div>
              )}
              <div className="flex gap-3 mt-5">
                {step>0&&<button type="button" onClick={()=>setStep(s=>s-1)} className="btn-ghost flex-1">← Prev</button>}
                {step<steps.length-1
                  ?<button type="button" onClick={nextStep} className="btn-gold flex-1">Next →</button>
                  :<button type="submit" disabled={formik.isSubmitting} className="btn-gold flex-1 disabled:opacity-50">
                    {formik.isSubmitting?'Processing...':coupon?`Confirm — $${total} (${coupon.discount}% off)`:`Confirm — $${total}`}
                  </button>
                }
              </div>
            </form>
          </div>

          {/* Summary */}
          <div>
            <div className="card p-5 sticky top-24">
              <img src={hotel.image} alt={hotel.name} className="w-full h-36 object-cover rounded-xl mb-4" />
              <h3 className="font-heading text-lg text-white">{hotel.name}</h3>
              <p className="text-ink-400 text-xs mt-1 mb-4">📍 {hotel.location}</p>
              <div className="border-t border-ink-800 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-ink-400"><span>${nightly}/night × {nights}</span><span>${subtotal}</span></div>
                {coupon&&<div className="flex justify-between text-emerald-400"><span>Coupon -{coupon.discount}%</span><span>-${subtotal-Math.round(afterCoupon)}</span></div>}
                <div className="flex justify-between text-ink-400"><span>Taxes (15%)</span><span>${taxes}</span></div>
                <div className="flex justify-between font-semibold text-base pt-2 border-t border-ink-800">
                  <span className="text-white">Total</span><span className="text-gradient">${total}</span>
                </div>
              </div>
              {sp&&<p className="text-gold-400/70 text-xs mt-3 text-center">🏷 Seasonal pricing applied</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
