import React, { useState, useEffect, useRef } from 'react'
import { initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged, signInAnonymously, signInWithCustomToken, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth'
import { getFirestore, collection, addDoc, doc, setDoc, onSnapshot, query, serverTimestamp, getDocs } from 'firebase/firestore'
import Chart from 'chart.js/auto'
import { doc as firestoreDoc, setDoc as firestoreSetDoc, onSnapshot as firestoreOnSnapshot } from 'firebase/firestore'

// Firebase config (use your own or the one from the original file)
const firebaseConfig = {
  apiKey: "AIzaSyBAKyKxWCfTU3m_IYeCG26bPJ0j_3CLcXk",
  authDomain: "vitalitytrackerapp.firebaseapp.com",
  projectId: "vitalitytrackerapp",
  storageBucket: "vitalitytrackerapp.appspot.com",
  messagingSenderId: "552197786422",
  appId: "1:552197786422:web:b0849482fea69032494197"
}

const appId = typeof window.__app_id !== 'undefined' ? window.__app_id : 'default-app-id'
const initialAuthToken = typeof window.__initial_auth_token !== 'undefined' ? window.__initial_auth_token : undefined

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const db = getFirestore(app)

// Icons as small components
const Icon = ({ children }) => <div className="h-8 w-8">{children}</div>
const HeartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
)
const ThermometerIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"></path></svg>
)
const ZapIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-500"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
)
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
)
const LungsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-400"><path d="M12 20a8 8 0 0 0 8-8V7a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v5a8 8 0 0 0 8 8Z"></path><path d="M12 12v8"></path><path d="M8 12a4 4 0 0 0-4 4"></path><path d="M16 12a4 4 0 0 1 4 4"></path></svg>
)
const MotionIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><path d="M13 4s-1-2-4-2-4 2-4 2v10s1 2 4 2 4-2 4-2V4z"></path><path d="M20 8s-1-2-4-2-4 2-4 2v10s1 2 4 2 4-2 4-2V8z"></path></svg>
)
const WaveIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-400"><path d="M2 12h3l3-9 3 18 3-9 3 6h3"></path></svg>
)
const ArrowLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 mr-2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
)
const SensorIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
    <path d="M21 16V8a2 2 0 0 0-2-2h-3V4a2 2 0 0 0-2-2H10a2 2 0 0 0-2 2v2H5a2 2 0 0 0-2 2v8"></path>
    <rect x="7" y="8" width="10" height="8" rx="2"></rect>
  </svg>
)

const LocationPinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-300"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
)

function DataCard({ icon, label, value, unit }) {
  return (
    <div className="bg-gray-800 rounded-lg p-4 flex flex-col items-center justify-center space-y-2 aspect-square">
      <div className="h-8 w-8">{icon}</div>
      <p className="text-sm text-gray-400 text-center">{label}</p>
      <div className="flex items-baseline">
        <span className="text-3xl font-semibold text-white">{value}</span>
        <span className="text-sm text-gray-400 ml-1">{unit}</span>
      </div>
    </div>
  )
}

function LoginScreen() {
  // Keep old lightweight anonymous login for quick entry. A full LoginPage component is used in the app now.
  return null
}

function LoginPage({ onSignedIn }) {
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [error, setError] = React.useState('')
  const provider = new GoogleAuthProvider()

  const handleAnonymous = async () => {
    try { await signInAnonymously(auth); onSignedIn && onSignedIn(); } catch (e) { setError(e.message) }
  }

  const handleGoogle = async () => {
    try { await signInWithPopup(auth, provider); onSignedIn && onSignedIn(); } catch (e) { setError(e.message) }
  }

  const handleEmailSignIn = async () => {
    setError('')
    try {
      // Import signInWithEmailAndPassword lazily to avoid top-level import noise
      const { signInWithEmailAndPassword, createUserWithEmailAndPassword } = await import('firebase/auth')
      await signInWithEmailAndPassword(auth, email, password)
      onSignedIn && onSignedIn()
    } catch (err) {
      // If sign in fails and it's a simple 'user-not-found', attempt to register
      try {
        const { createUserWithEmailAndPassword } = await import('firebase/auth')
        await createUserWithEmailAndPassword(auth, email, password)
        onSignedIn && onSignedIn()
      } catch (rErr) {
        setError(rErr.message || rErr.toString())
      }
    }
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-gray-800 rounded-lg p-6 shadow">
        <h2 className="text-2xl font-bold text-cyan-400 mb-4">Sign in to Vitality Tracker</h2>
        {error && <div className="bg-red-600 text-white p-2 rounded mb-3">{error}</div>}
        <label className="block text-sm text-gray-300">Email</label>
        <input value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-2 rounded bg-gray-700 text-white mb-3" />
        <label className="block text-sm text-gray-300">Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-3 py-2 rounded bg-gray-700 text-white mb-4" />
        <button onClick={handleEmailSignIn} className="w-full bg-blue-600 hover:bg-blue-700 py-2 rounded font-bold mb-3">Sign in / Register</button>
        <button onClick={handleGoogle} className="w-full bg-red-600 hover:bg-red-700 py-2 rounded font-bold mb-3">Sign in with Google</button>
        <button onClick={handleAnonymous} className="w-full bg-gray-600 hover:bg-gray-500 py-2 rounded font-bold">Continue as Guest</button>
        <p className="text-xs text-gray-400 mt-3">If signing in with email for the first time, an account will be created automatically.</p>
      </div>
    </div>
  )
}

function NamePrompt({ initialName = '', onSave, onCancel }) {
  const [name, setName] = React.useState(initialName)
  const [error, setError] = React.useState('')
  const save = () => {
    if (!name || name.trim().length < 2) { setError('Please enter at least 2 characters') ; return }
    onSave(name.trim())
  }
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-sm">
        <h3 className="text-lg font-bold text-white mb-2">Set your display name</h3>
        <p className="text-sm text-gray-400 mb-3">This name will be shown to you and used for saved workouts.</p>
        {error && <div className="text-sm text-red-400 mb-2">{error}</div>}
        <input className="w-full px-3 py-2 rounded bg-gray-700 text-white mb-3" value={name} onChange={e=>setName(e.target.value)} />
        <div className="flex justify-end space-x-2">
          <button onClick={onCancel} className="px-3 py-1 rounded bg-gray-600">Cancel</button>
          <button onClick={save} className="px-3 py-1 rounded bg-cyan-500">Save</button>
        </div>
      </div>
    </div>
  )
}

function LocationPermissionModal({ open, onClose }) {
  const [error, setError] = React.useState('')

  const askPermission = (persist) => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.')
      return
    }
    navigator.geolocation.getCurrentPosition((pos) => {
      // permission granted
      if (persist) localStorage.setItem('locationAllowed', 'true')
      else sessionStorage.setItem('locationAllowed_temp', 'true')
      // optionally show a notification
      try {
        if (window.Notification && Notification.permission !== 'granted') {
          Notification.requestPermission().then(p => { if (p === 'granted') new Notification('Location enabled', { body: 'Location access granted' }) })
        } else if (window.Notification && Notification.permission === 'granted') {
          new Notification('Location enabled', { body: 'Location access granted' })
        }
      } catch (e) {}
      onClose()
    }, (err) => {
      setError(err.message || 'Permission denied')
      onClose()
    }, { enableHighAccuracy: true, timeout: 10000 })
  }

  const neverAllow = () => {
    localStorage.setItem('locationNever', 'true')
    onClose()
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900 rounded-xl p-6 w-full max-w-sm text-white">
        <h3 className="text-lg font-semibold mb-2">This file wants to</h3>
        <p className="text-sm text-gray-300 mb-4">Know your location</p>
        {error && <div className="text-sm text-red-400 mb-3">{error}</div>}
        <div className="space-y-3">
          <button onClick={()=>askPermission(true)} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg">Allow while visiting the site</button>
          <button onClick={()=>askPermission(false)} className="w-full bg-blue-600/80 hover:bg-blue-700 text-white py-3 rounded-lg">Allow this time</button>
          <button onClick={neverAllow} className="w-full bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-lg">Never allow</button>
        </div>
      </div>
    </div>
  )
}

function WorkoutDetailView({ workout, user, userProfile, onBack }) {
  const [dataPoints, setDataPoints] = useState([])
  const [summaryStats, setSummaryStats] = useState({ avgHr: 0, peakHr: 0, avgSpo2: 0, avgActivity: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const chartRefs = { hr: useRef(null), spo2: useRef(null), activity: useRef(null) }

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      const dataPointsPath = `artifacts/${appId}/users/${user.uid}/workouts/${workout.id}/dataPoints`
      const q = query(collection(db, dataPointsPath))
      const querySnapshot = await getDocs(q)
      const points = []
      querySnapshot.forEach(d => points.push({ ...d.data(), timestamp: d.data().timestamp?.toDate ? d.data().timestamp.toDate() : new Date() }))
      points.sort((a,b) => a.timestamp - b.timestamp)
      setDataPoints(points)

      if (points.length > 0) {
        const hrSum = points.reduce((acc,p)=>acc + (p.heartRate||0),0)
        const spo2Sum = points.reduce((acc,p)=>acc + (p.spo2||0),0)
        const activitySum = points.reduce((acc,p)=>acc + (p.activity||0),0)
        setSummaryStats({ avgHr: Math.round(hrSum/points.length), peakHr: Math.max(...points.map(p=>p.heartRate||0)), avgSpo2: parseFloat((spo2Sum/points.length).toFixed(1)), avgActivity: Math.round(activitySum/points.length) })
      }
      setIsLoading(false)
    }
    fetchData()
  }, [workout, user])

  useEffect(() => {
    if (dataPoints.length > 0 && !isLoading) {
      const createChart = (canvasRef, chartConfig) => {
        if (!canvasRef.current) return
        const ctx = canvasRef.current.getContext('2d')
        if (canvasRef.current.chartInstance) canvasRef.current.chartInstance.destroy()
        const newChart = new Chart(ctx, { type: 'line', data: chartConfig.data, options: chartConfig.options })
        canvasRef.current.chartInstance = newChart
      }
      const baseChartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, title: { display: true, color: '#fff', font: { size: 16 } } }, scales: { y: { ticks: { color: '#9ca3af' }, grid: { color: '#374151' } }, x: { ticks: { color: '#9ca3af', maxRotation: 0, minRotation: 0 }, grid: { color: '#374151' } } } }
      createChart(chartRefs.hr, { options: { ...baseChartOptions, plugins: { ...baseChartOptions.plugins, title: { ...baseChartOptions.plugins.title, text: 'Heart Rate (bpm)' } } }, data: { labels: dataPoints.map(p=>p.timestamp.toLocaleTimeString()), datasets: [{ data: dataPoints.map(p=>p.heartRate), borderColor: 'rgb(239,68,68)', backgroundColor: 'rgba(239,68,68,0.5)', tension: 0.2 }] } })
      createChart(chartRefs.spo2, { options: { ...baseChartOptions, plugins: { ...baseChartOptions.plugins, title: { ...baseChartOptions.plugins.title, text: 'SpO₂ (%)' } }, scales: { ...baseChartOptions.scales, y: { ...baseChartOptions.scales.y, min: 90, max: 100 } } }, data: { labels: dataPoints.map(p=>p.timestamp.toLocaleTimeString()), datasets: [{ data: dataPoints.map(p=>p.spo2), borderColor: 'rgb(99,102,241)', backgroundColor: 'rgba(99,102,241,0.5)', tension: 0.2 }] } })
      createChart(chartRefs.activity, { options: { ...baseChartOptions, plugins: { ...baseChartOptions.plugins, title: { ...baseChartOptions.plugins.title, text: 'Activity (steps/m)' } } }, data: { labels: dataPoints.map(p=>p.timestamp.toLocaleTimeString()), datasets: [{ data: dataPoints.map(p=>p.activity), borderColor: 'rgb(34,197,94)', backgroundColor: 'rgba(34,197,94,0.5)', tension: 0.2 }] } })
    }
    return () => { Object.values(chartRefs).forEach(ref=>{ if (ref.current && ref.current.chartInstance) ref.current.chartInstance.destroy() }) }
  }, [dataPoints, isLoading])

  if (isLoading) return <div className="text-center py-10">Loading workout analysis...</div>
  return (
    <div>
      <header className="flex justify-between items-center mb-6">
        <div>
                            <h1 className="text-2xl font-bold text-cyan-400">Workout Analysis</h1>
                            <p className="text-sm text-gray-400">{userProfile?.displayName ? `${userProfile.displayName} • ` : ''}{workout.startTime?.toDate ? workout.startTime.toDate().toLocaleString() : ''}</p>
        </div>
        <button onClick={onBack} className="flex items-center bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"><ArrowLeftIcon /> Back</button>
      </header>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <DataCard icon={<HeartIcon/>} label="Avg. HR" value={summaryStats.avgHr} unit="bpm" />
        <DataCard icon={<HeartIcon/>} label="Peak HR" value={summaryStats.peakHr} unit="bpm" />
        <DataCard icon={<LungsIcon/>} label="Avg. SpO₂" value={summaryStats.avgSpo2} unit="%" />
        <DataCard icon={<MotionIcon/>} label="Avg. Activity" value={summaryStats.avgActivity} unit="s/m" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-lg p-4 h-80"><canvas ref={chartRefs.hr} className="canvas-card"></canvas></div>
        <div className="bg-gray-800 rounded-lg p-4 h-80"><canvas ref={chartRefs.spo2} className="canvas-card"></canvas></div>
        <div className="bg-gray-800 rounded-lg p-4 h-80 lg:col-span-2"><canvas ref={chartRefs.activity} className="canvas-card"></canvas></div>
      </div>
    </div>
  )
}

function DashboardView({ user, userProfile, onSelectWorkout, onEditName }) {
  const [isConnected, setIsConnected] = useState(false)
  const [showLocationModal, setShowLocationModal] = useState(false)
  const [alarmActive, setAlarmActive] = useState(false)
  const [alarmMuted, setAlarmMuted] = useState(false)
  const [lastAlert, setLastAlert] = useState(null)
  const [isWorkoutActive, setIsWorkoutActive] = useState(false)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [pastWorkouts, setPastWorkouts] = useState([])
  const [sensorData, setSensorData] = useState({ heartRate: 0, temperature: 0, spo2: 0, activity: 0, hrv: 0, intensity: 0 })
  const [locationName, setLocationName] = useState('')
  const [locationError, setLocationError] = useState('')
  const locationWatchRef = useRef(null)

  const dataIntervalRef = useRef(null)
  const timerIntervalRef = useRef(null)
  const workoutDocRef = useRef(null)
  const alarmToneRef = useRef({ ctx: null, oscillator: null, gain: null })

  useEffect(()=>{
    const workoutsColPath = `artifacts/${appId}/users/${user.uid}/workouts`
    const q = query(collection(db, workoutsColPath))
    const unsubscribeWorkouts = onSnapshot(q, (querySnapshot)=>{
      const workouts = []
      querySnapshot.forEach(doc=>workouts.push({ id: doc.id, ...doc.data() }))
      workouts.sort((a,b)=>(b.startTime?.toMillis?.()||0) - (a.startTime?.toMillis?.()||0))
      setPastWorkouts(workouts)
    })

    return ()=>{ unsubscribeWorkouts(); }
  }, [user.uid])

  // Reverse geocode helper using OpenStreetMap Nominatim
  const reverseGeocode = async (lat, lon) => {
    try {
      setLocationName('Tracking...')
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`
      const res = await fetch(url, { headers: { 'Accept': 'application/json' } })
      if (!res.ok) throw new Error('Reverse geocode failed')
      const data = await res.json()
      // Prefer display_name or fallback to locality fields
      const name = data.display_name || (data.address && (data.address.village || data.address.town || data.address.city || data.address.county)) || 'Unknown location'
      setLocationName(name)
    } catch (e) {
      console.error('Reverse geocode error', e)
      setLocationError('Location name unavailable')
      setLocationName('')
    }
  }

  const startLocationWatch = () => {
    if (!navigator.geolocation) { setLocationError('Geolocation not supported'); return }
    // already watching
    if (locationWatchRef.current) return
    const id = navigator.geolocation.watchPosition((pos) => {
      setLocationError('')
      const { latitude, longitude } = pos.coords
      reverseGeocode(latitude, longitude)
    }, (err) => {
      console.error('Location watch error', err)
      setLocationError(err.message || 'Location unavailable')
    }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 })
    locationWatchRef.current = id
    setLocationName('Tracking...')
  }

  const stopLocationWatch = () => {
    if (locationWatchRef.current && navigator.geolocation) {
      navigator.geolocation.clearWatch(locationWatchRef.current)
      locationWatchRef.current = null
    }
    setLocationName('')
  }

  // Start location watch if allowed when connected
  useEffect(()=>{
    const never = localStorage.getItem('locationNever')
    const allowed = localStorage.getItem('locationAllowed') || sessionStorage.getItem('locationAllowed_temp')
    if (isConnected && !never && allowed) {
      startLocationWatch()
    }
    if (!isConnected) stopLocationWatch()
    return ()=> stopLocationWatch()
  }, [isConnected])

  // location request removed

  useEffect(()=>{
    if (isConnected) { dataIntervalRef.current = setInterval(()=>generateFakeSensorData(false), 2000) } else { clearInterval(dataIntervalRef.current); setSensorData({ heartRate: 0, temperature: 0, spo2: 0, activity: 0, hrv: 0, intensity: 0 }) }
    return ()=> clearInterval(dataIntervalRef.current)
  }, [isConnected])

  const stopWorkout = () => {
    setIsWorkoutActive(false)
    if (workoutDocRef.current) { setDoc(workoutDocRef.current, { status: 'completed', duration: elapsedTime }, { merge: true }) ; workoutDocRef.current = null }
  }

  const handleWorkoutToggle = async()=>{
    if (!isConnected || !user) return
    if (!isWorkoutActive) {
      const workoutsColPath = `artifacts/${appId}/users/${user.uid}/workouts`
      const docRef = await addDoc(collection(db, workoutsColPath), { startTime: serverTimestamp(), status: 'active', duration: 0 })
      workoutDocRef.current = docRef
      setIsWorkoutActive(true)
    } else { stopWorkout() }
  }

  useEffect(()=>{
    if (isWorkoutActive) { setElapsedTime(0); timerIntervalRef.current = setInterval(()=>{ setElapsedTime(prev=>prev+1) }, 1000) } else { clearInterval(timerIntervalRef.current) }
    return ()=> clearInterval(timerIntervalRef.current)
  }, [isWorkoutActive])

  const generateFakeSensorData = (isRecording)=>{
    const heartRate = Math.floor(Math.random()*70) + 90
    const newData = { heartRate, temperature: (Math.random()*1.5 + 37.0).toFixed(1), spo2: Math.floor(Math.random()*5) + 95, activity: Math.floor(Math.random()*120) + 60, hrv: Math.floor(Math.random()*40) + 30, intensity: ((heartRate - 60) / 140 * 10).toFixed(1), timestamp: new Date() }
    setSensorData(newData)
    if (isRecording && workoutDocRef.current) { addDoc(collection(db, `${workoutDocRef.current.path}/dataPoints`), newData) }
    // Heart-rate alarm detection
    // Simple rules: if heart rate exceeds 150 bpm OR drops below 35 bpm, trigger alarm
    const hr = newData.heartRate
    if ((hr >= 150 || hr <= 35) && !alarmActive) {
      triggerAlarm(hr)
    }
  }

  const triggerAlarm = async (hr) => {
    setAlarmActive(true)
    setLastAlert({ heartRate: hr, timestamp: new Date() })
    // Start audible alarm unless muted
    if (!alarmMuted) startAlarmTone()
    // Try to vibrate (mobile)
    try { if (navigator.vibrate) navigator.vibrate([500,200,500,200,1000]) } catch(e){}
    // Log alert to Firestore: artifacts/{appId}/users/{uid}/alerts
    try {
      const alertsPath = `artifacts/${appId}/users/${user.uid}/alerts`
      await addDoc(collection(db, alertsPath), { heartRate: hr, timestamp: serverTimestamp(), acknowledged: false })
    } catch (err) { console.error('Failed to log alert', err) }
  }

  const startAlarmTone = () => {
    try {
      if (!alarmToneRef.current.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext
        const ctx = new AudioContext()
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = 880
        gain.gain.value = 0.001
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        // ramp up volume
        gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.2)
        alarmToneRef.current = { ctx, oscillator: osc, gain }
      }
    } catch(e) { console.error('Alarm audio failed', e) }
  }

  const stopAlarmTone = () => {
    try {
      const { ctx, oscillator, gain } = alarmToneRef.current || {}
      if (gain && ctx) {
        gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.1)
      }
      if (oscillator) oscillator.stop(ctx.currentTime + 0.2)
      alarmToneRef.current = { ctx: null, oscillator: null, gain: null }
    } catch(e){ console.error('Stop alarm failed', e) }
  }

  const acknowledgeAlarm = () => {
    setAlarmActive(false)
    stopAlarmTone()
    try { if (navigator.vibrate) navigator.vibrate(0) } catch(e){}
  }

  const toggleMute = () => {
    setAlarmMuted(prev=>{
      const next = !prev
      if (next) stopAlarmTone()
      else if (alarmActive) startAlarmTone()
      return next
    })
  }

  useEffect(()=>{
    let recordingInterval
    if (isWorkoutActive) { recordingInterval = setInterval(()=>generateFakeSensorData(true), 5000) }
    return ()=> clearInterval(recordingInterval)
  }, [isWorkoutActive])

  const formatTime = (seconds)=>{ const mins = Math.floor(seconds/60).toString().padStart(2,'0'); const secs = (seconds%60).toString().padStart(2,'0'); return `${mins}:${secs}` }

  return (
    <div className="max-w-2xl mx-auto">
      <header className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-cyan-400">Vitality Health Dashboard</h1>
            <p className="text-sm text-gray-400">{userProfile?.displayName || 'Unnamed user'}</p>
          </div>
          <div className="flex items-center space-x-2 text-cyan-400">
            <UserIcon/>
            <span className="text-xs font-mono opacity-75">{user.uid.substring(0,8)}...</span>
            <button onClick={()=>onEditName && onEditName()} className="ml-2 bg-gray-700 hover:bg-gray-600 text-sm px-2 py-1 rounded">Edit</button>
            <button onClick={async ()=>{ try { await signOut(auth) } catch(e){ console.error('Sign out failed', e) } }} className="ml-3 bg-gray-700 hover:bg-gray-600 text-sm px-3 py-1 rounded">Sign Out</button>
          </div>
        </header>
      <main>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div className={`status-indicator flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${isConnected ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
            <div className={`p-2 rounded-full ${isConnected ? 'bg-green-600/20' : 'bg-red-600/20'}`}><SensorIcon /></div>
            <div className="flex flex-col">
              <span className="font-semibold">{isConnected ? 'Sensor Connected' : 'Sensor Disconnected'}</span>
              <span className="text-xs text-gray-400">{isConnected ? 'Receiving data' : 'No device'}</span>
            </div>
          </div>
          <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gray-800 text-sm">
            <div className="p-1 rounded-full bg-gray-700"><LocationPinIcon/></div>
            <div className="flex flex-col">
              <span className="font-semibold">{locationName ? 'Location' : 'Location'}</span>
              <span className="text-xs text-gray-400">{locationName || 'Not tracking'}</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          <DataCard icon={<HeartIcon/>} label="Heart Rate" value={sensorData.heartRate} unit="bpm" />
          <DataCard icon={<LungsIcon/>} label="SpO₂" value={sensorData.spo2} unit="%" />
          <DataCard icon={<WaveIcon/>} label="HRV / Stress" value={sensorData.hrv} unit="ms" />
          <DataCard icon={<ThermometerIcon/>} label="Body Temp" value={sensorData.temperature} unit="°C" />
          <DataCard icon={<MotionIcon/>} label="Activity" value={sensorData.activity} unit="steps/m" />
          <DataCard icon={<ZapIcon/>} label="Intensity" value={sensorData.intensity} unit="/ 10" />
        </div>
        <div className="bg-gray-800 rounded-lg p-4 mb-6 text-center">
          <h2 className="text-lg font-semibold text-gray-400 mb-2">Workout Session</h2>
          <div className="text-5xl font-mono tracking-widest text-cyan-300 mb-2">{formatTime(elapsedTime)}</div>
          <p className={`font-medium ${isWorkoutActive ? 'text-green-400' : 'text-yellow-400'}`}>{isWorkoutActive ? 'SESSION IN PROGRESS' : 'SESSION PAUSED'}</p>
        </div>
        <div className="flex flex-col space-y-4 mb-8">
          <button onClick={()=>{
              // If user has not chosen a location preference, show modal before connecting
              const never = localStorage.getItem('locationNever')
              const allowed = localStorage.getItem('locationAllowed')
              if (!never && !allowed && !isConnected) {
                setShowLocationModal(true)
                return
              }
              setIsConnected(!isConnected)
            }} className={`w-full py-3 rounded-lg font-bold text-lg transition-all duration-300 ${isConnected ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}>{isConnected ? 'Disconnect Sensor' : 'Connect to Sensor'}</button>
          <button onClick={handleWorkoutToggle} disabled={!isConnected} className={`w-full py-3 rounded-lg font-bold text-lg transition-all duration-300 ${!isConnected ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : isWorkoutActive ? 'bg-yellow-500 hover:bg-yellow-600 text-black' : 'bg-green-500 hover:bg-green-600 text-black'}`}>{isWorkoutActive ? 'Stop Workout' : 'Start Workout'}</button>
        </div>
        <div className="past-workouts">
          <h3 className="text-xl font-bold text-gray-300 mb-4">Past Workouts</h3>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
            {pastWorkouts.length > 0 ? (
              pastWorkouts.map(w => (
                <button key={w.id} onClick={()=>onSelectWorkout(w)} className="w-full bg-gray-800 hover:bg-gray-700 rounded-lg p-3 flex justify-between items-center text-left">
                  <div>
                    <p className="font-semibold">{w.startTime?.toDate ? w.startTime.toDate().toLocaleDateString() : ''}</p>
                    <p className="text-xs text-gray-400">{w.startTime?.toDate ? w.startTime.toDate().toLocaleTimeString() : ''}</p>
                  </div>
                  <p className="font-mono text-lg">{formatTime(w.duration)}</p>
                </button>
              ))
            ) : (<p className="text-gray-500 text-center py-4">No past workouts recorded.</p>)}
          </div>
        </div>
      </main>
      <LocationPermissionModal open={showLocationModal} onClose={()=>{ setShowLocationModal(false); setIsConnected(true) }} />
      {/* Alarm UI overlay */}
      {alarmActive && (
        <div className="fixed inset-0 flex items-end md:items-center justify-center p-4 pointer-events-none">
          <div className="w-full max-w-lg bg-red-700 text-white rounded-lg p-4 shadow-lg pointer-events-auto">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-lg font-bold">Heart-rate Alert</h4>
                <p className="text-sm">Abnormal heart rate detected: <span className="font-mono">{lastAlert?.heartRate}</span> bpm</p>
                <p className="text-xs text-red-100 mt-1">If this is a medical emergency call local emergency services immediately.</p>
              </div>
              <div className="flex flex-col items-end space-y-2">
                <button onClick={toggleMute} className="bg-gray-800 px-3 py-1 rounded text-sm">{alarmMuted ? 'Unmute' : 'Mute'}</button>
                <button onClick={acknowledgeAlarm} className="bg-black text-red-200 px-3 py-1 rounded text-sm">Stop</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function App(){
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [showNamePrompt, setShowNamePrompt] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedWorkout, setSelectedWorkout] = useState(null)
  const userDocUnsubRef = useRef(null)

  useEffect(()=>{
    const unsubscribe = onAuthStateChanged(auth, async (currentUser)=>{
      if (currentUser) {
        setUser(currentUser)
        // Upsert basic user profile document at artifacts/{appId}/users/{uid}
        try {
          const userDocRef = firestoreDoc(db, 'artifacts', appId, 'users', currentUser.uid)
          await firestoreSetDoc(userDocRef, {
            uid: currentUser.uid,
            email: currentUser.email || null,
            providers: (currentUser.providerData || []).map(p=>p.providerId),
            lastSignIn: serverTimestamp()
          }, { merge: true })
          // subscribe to user doc
          if (userDocUnsubRef.current) { userDocUnsubRef.current() ; userDocUnsubRef.current = null }
          userDocUnsubRef.current = firestoreOnSnapshot(userDocRef, snap => {
            const data = snap.exists() ? snap.data() : null
            setUserProfile(data)
            if (!data || !data.displayName) setShowNamePrompt(true)
          })
        } catch (e) { console.error('Failed to upsert user profile', e) }
      } else if (initialAuthToken) {
        try { await signInWithCustomToken(auth, initialAuthToken) } catch (error) { console.error('Custom token sign-in failed', error); await signInAnonymously(auth) }
      } else {
        setUser(null)
        setUserProfile(null)
        if (userDocUnsubRef.current) { userDocUnsubRef.current(); userDocUnsubRef.current = null }
      }
      setIsLoading(false)
    })
    return ()=> unsubscribe()
  }, [])

  // helper to update display name in user profile
  const updateDisplayName = async (name) => {
    if (!user) return
    try {
      const userDocRef = firestoreDoc(db, 'artifacts', appId, 'users', user.uid)
      await firestoreSetDoc(userDocRef, { displayName: name, displayNameLower: name.toLowerCase(), lastUpdated: serverTimestamp() }, { merge: true })
      setShowNamePrompt(false)
    } catch (e) { console.error('Failed to update display name', e) }
  }

  if (isLoading) return <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">Loading...</div>
  if (!user) return <LoginPage onSignedIn={() => { /* auth state will update via onAuthStateChanged */ }} />
  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans p-4 flex flex-col items-center">
      <div className="w-full max-w-4xl">
        {selectedWorkout ? <WorkoutDetailView workout={selectedWorkout} user={user} userProfile={userProfile} onBack={()=>setSelectedWorkout(null)} /> : <DashboardView user={user} userProfile={userProfile} onSelectWorkout={setSelectedWorkout} onEditName={()=>setShowNamePrompt(true)} />}
      </div>
      {showNamePrompt && <NamePrompt initialName={userProfile?.displayName||''} onSave={updateDisplayName} onCancel={()=>setShowNamePrompt(false)} />}
    </div>
  )
}
