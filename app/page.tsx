// 'use client';

// import { useState } from 'react';
// import Link from 'next/link';

// export default function Home() {
//   const [formData, setFormData] = useState({
//     name: '',
//     phone: '',
//     city: '',
//     description: '',
//     serviceType: 'Service 1'
//   });
//   const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error', message: string }>({ type: 'idle', message: '' });
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setIsSubmitting(true);
//     setStatus({ type: 'idle', message: '' });

//     try {
//       const response = await fetch('/api/request-service', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(formData),
//       });

//       const data = await response.json();

//       if (data.success) {
//         setStatus({ type: 'success', message: 'Lead successfully routed to providers!' });
//         setFormData({ name: '', phone: '', city: '', description: '', serviceType: 'Service 1' }); 
//       } else {
//         setStatus({ type: 'error', message: data.error || 'Failed to submit request.' });
//       }
//     } catch (error) {
//       setStatus({ type: 'error', message: 'Network error. Please try again.' });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <main style={{ padding: '2rem', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto', minHeight: '100vh' }}>
      
//       {/* Admin Navigation Banner */}
//       <nav style={{ display: 'flex', gap: '1rem', marginBottom: '3rem', padding: '1rem', backgroundColor: '#1f2937', borderRadius: '8px', border: '1px solid #374151' }}>
//         <span style={{ fontWeight: 'bold', marginRight: 'auto', color: '#f3f4f6' }}>⚙️ Admin Portal:</span>
//         <Link href="/dashboard" style={{ color: '#60a5fa', textDecoration: 'none', fontWeight: 'bold' }}>Live Dashboard</Link>
//         <Link href="/test-tools" style={{ color: '#60a5fa', textDecoration: 'none', fontWeight: 'bold' }}>Test Tools</Link>
//       </nav>

//       {/* Customer Facing Header - White text for dark background */}
//       <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
//         <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', color: '#ffffff' }}>Request a Service</h1>
//         <p style={{ color: '#a1a1aa', fontSize: '1.1rem' }}>Fill out the form below and our smart engine will match you with the best providers instantly.</p>
//       </header>

//       {/* Service Request Form - White card, dark text inside */}
//       <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', backgroundColor: '#ffffff', padding: '2.5rem', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
        
//         {status.type !== 'idle' && (
//           <div style={{ padding: '1rem', borderRadius: '6px', backgroundColor: status.type === 'success' ? '#e6ffed' : '#ffebe9', color: status.type === 'success' ? '#2da44e' : '#cf222e', fontWeight: 'bold', textAlign: 'center', border: `1px solid ${status.type === 'success' ? '#81c995' : '#f4a29c'}` }}>
//             {status.message}
//           </div>
//         )}

//         <div style={{ display: 'flex', gap: '1rem' }}>
//           <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
//             <label htmlFor="name" style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#333' }}>Full Name</label>
//             <input id="name" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid #ccc', color: '#111', backgroundColor: '#fff' }} placeholder="John Doe" />
//           </div>
//           <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
//             <label htmlFor="phone" style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#333' }}>Phone Number</label>
//             <input id="phone" required type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid #ccc', color: '#111', backgroundColor: '#fff' }} placeholder="555-0198" />
//           </div>
//         </div>

//         <div style={{ display: 'flex', gap: '1rem' }}>
//           <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
//             <label htmlFor="city" style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#333' }}>City</label>
//             <input id="city" required value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid #ccc', color: '#111', backgroundColor: '#fff' }} placeholder="Boston" />
//           </div>
//           <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
//             <label htmlFor="serviceType" style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#333' }}>Required Service</label>
//             <select id="serviceType" value={formData.serviceType} onChange={(e) => setFormData({...formData, serviceType: e.target.value})} style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid #ccc', backgroundColor: '#fff', color: '#111', cursor: 'pointer' }}>
//               <option value="Service 1">Service 1</option>
//               <option value="Service 2">Service 2</option>
//               <option value="Service 3">Service 3</option>
//             </select>
//           </div>
//         </div>

//         <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
//           <label htmlFor="description" style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#333' }}>Request Details</label>
//           <textarea id="description" required rows={4} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid #ccc', resize: 'vertical', color: '#111', backgroundColor: '#fff' }} placeholder="Briefly describe what you need help with..." />
//         </div>

//         <button disabled={isSubmitting} type="submit" style={{ padding: '1rem', backgroundColor: isSubmitting ? '#9ca3af' : '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '1rem', cursor: isSubmitting ? 'not-allowed' : 'pointer', transition: 'background-color 0.2s', marginTop: '1rem' }}>
//           {isSubmitting ? 'Routing Lead...' : 'Submit Request'}
//         </button>

//       </form>
//     </main>
//   );
// }

'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    city: '',
    description: '',
    serviceType: 'Service 1'
  });
  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error', message: string }>({ type: 'idle', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: 'idle', message: '' });

    try {
      const response = await fetch('/api/request-service', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setStatus({ type: 'success', message: 'Lead successfully routed to providers.' });
        setFormData({ name: '', phone: '', city: '', description: '', serviceType: 'Service 1' }); 
      } else {
        setStatus({ type: 'error', message: data.error || 'Failed to submit request.' });
      }
    } catch (error) {
      setStatus({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main style={{ 
      minHeight: '100vh', 
      backgroundColor: '#000000', 
      color: '#ededed', 
      fontFamily: 'system-ui, -apple-system, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '3rem 1.5rem'
    }}>
      
      {/* Sleek Pill Navigation */}
      <nav style={{ 
        display: 'flex', 
        alignItems: 'center',
        gap: '1.5rem', 
        marginBottom: '4rem', 
        padding: '0.75rem 1.5rem', 
        backgroundColor: '#0a0a0a', 
        borderRadius: '999px', 
        border: '1px solid #222' 
      }}>
        <span style={{ fontSize: '0.85rem', color: '#888', letterSpacing: '0.5px' }}>ADMIN</span>
        <Link href="/dashboard" style={{ color: '#ededed', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>Dashboard</Link>
        <Link href="/test-tools" style={{ color: '#ededed', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>Test Tools</Link>
      </nav>

      {/* Minimal Header */}
      <header style={{ textAlign: 'center', marginBottom: '3rem', maxWidth: '500px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '600', letterSpacing: '-0.02em', marginBottom: '1rem', color: '#ffffff' }}>
          Request Service
        </h1>
        <p style={{ color: '#888', fontSize: '1rem', lineHeight: '1.5' }}>
          Enter your details below. Our routing engine will instantly match you with the optimal provider.
        </p>
      </header>

      {/* Aesthetic Glass/Dark Form */}
      <form onSubmit={handleSubmit} style={{ 
        width: '100%', 
        maxWidth: '560px', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '1.25rem', 
        backgroundColor: '#0a0a0a', 
        padding: '2.5rem', 
        borderRadius: '16px', 
        border: '1px solid #222',
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
      }}>
        
        {status.type !== 'idle' && (
          <div style={{ 
            padding: '0.875rem', 
            borderRadius: '8px', 
            backgroundColor: status.type === 'success' ? '#022c22' : '#450a0a', 
            color: status.type === 'success' ? '#34d399' : '#f87171', 
            fontSize: '0.9rem',
            textAlign: 'center', 
            border: `1px solid ${status.type === 'success' ? '#065f46' : '#7f1d1d'}` 
          }}>
            {status.message}
          </div>
        )}

        <div style={{ display: 'flex', gap: '1.25rem' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label htmlFor="name" style={{ fontSize: '0.8rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Full Name</label>
            <input id="name" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} 
              style={{ padding: '0.875rem', borderRadius: '8px', border: '1px solid #222', backgroundColor: '#111', color: '#fff', fontSize: '0.95rem', outline: 'none' }} 
              placeholder="Jane Doe" 
            />
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label htmlFor="phone" style={{ fontSize: '0.8rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Phone Number</label>
            <input id="phone" required type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} 
              style={{ padding: '0.875rem', borderRadius: '8px', border: '1px solid #222', backgroundColor: '#111', color: '#fff', fontSize: '0.95rem', outline: 'none' }} 
              placeholder="555-0198" 
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1.25rem' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label htmlFor="city" style={{ fontSize: '0.8rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>City</label>
            <input id="city" required value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} 
              style={{ padding: '0.875rem', borderRadius: '8px', border: '1px solid #222', backgroundColor: '#111', color: '#fff', fontSize: '0.95rem', outline: 'none' }} 
              placeholder="Boston" 
            />
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label htmlFor="serviceType" style={{ fontSize: '0.8rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Service Type</label>
            <select id="serviceType" value={formData.serviceType} onChange={(e) => setFormData({...formData, serviceType: e.target.value})} 
              style={{ padding: '0.875rem', borderRadius: '8px', border: '1px solid #222', backgroundColor: '#111', color: '#fff', fontSize: '0.95rem', outline: 'none', cursor: 'pointer', appearance: 'none' }}>
              <option value="Service 1">Service 1</option>
              <option value="Service 2">Service 2</option>
              <option value="Service 3">Service 3</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <label htmlFor="description" style={{ fontSize: '0.8rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Request Details</label>
          <textarea id="description" required rows={3} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} 
            style={{ padding: '0.875rem', borderRadius: '8px', border: '1px solid #222', backgroundColor: '#111', color: '#fff', fontSize: '0.95rem', outline: 'none', resize: 'vertical' }} 
            placeholder="Briefly describe what you need help with..." 
          />
        </div>

        <button disabled={isSubmitting} type="submit" 
          style={{ 
            marginTop: '0.5rem',
            padding: '1rem', 
            backgroundColor: isSubmitting ? '#333' : '#ededed', 
            color: isSubmitting ? '#888' : '#000', 
            border: 'none', 
            borderRadius: '8px', 
            fontWeight: '600', 
            fontSize: '1rem', 
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease'
          }}>
          {isSubmitting ? 'Routing...' : 'Submit Request'}
        </button>

      </form>
    </main>
  );
}