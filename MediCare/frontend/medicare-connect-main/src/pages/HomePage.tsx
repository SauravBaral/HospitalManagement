import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Calendar, Shield, Clock, Users, Stethoscope, Building2, Phone, Mail, MapPin, ChevronRight } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function HomePage() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API}/doctors/`).then(r => setDoctors((r.data.results || r.data).slice(0, 4))).catch(() => {});
    axios.get(`${API}/departments/?is_active=true`).then(r => setDepartments((r.data.results || r.data).slice(0, 6))).catch(() => {});
  }, []);

  const handleBook = () => {
    if (isAuthenticated && user?.role === 'patient') navigate('/patient/book');
    else navigate('/login');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Heart className="h-4 w-4 text-white fill-white" />
            </div>
            <span className="font-bold text-lg">Medicare Connect</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-blue-600">Login</Link>
            <Link to="/register" className="px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700">Sign Up</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-16 min-h-[80vh] flex items-center bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-6xl mx-auto px-4 py-20 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-5">
              Quality Healthcare,<br /><span className="text-blue-600">Made Simple</span>
            </h1>
            <p className="text-gray-500 text-lg mb-8 leading-relaxed">
              Book appointments with expert doctors, manage your health records, and get prescriptions — all in one place.
            </p>
            <div className="flex gap-3">
              <button onClick={handleBook} className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 flex items-center gap-2">
                <Calendar className="h-4 w-4" /> Book Appointment
              </button>
              <Link to="/register" className="px-6 py-3 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:border-blue-300 hover:text-blue-600">
                Get Started
              </Link>
            </div>
            <div className="flex gap-8 mt-10">
              {[{ v: '50+', l: 'Doctors' }, { v: '10K+', l: 'Patients' }, { v: '24/7', l: 'Support' }].map(s => (
                <div key={s.l}><p className="text-2xl font-bold text-blue-600">{s.v}</p><p className="text-xs text-gray-400">{s.l}</p></div>
              ))}
            </div>
          </div>
          <div className="hidden md:grid grid-cols-2 gap-4">
            {[
              { icon: Shield, title: 'Secure', desc: 'Your data is encrypted', color: 'bg-blue-50 text-blue-600' },
              { icon: Clock, title: 'Fast', desc: 'Book in minutes', color: 'bg-green-50 text-green-600' },
              { icon: Users, title: 'Expert', desc: 'Certified specialists', color: 'bg-purple-50 text-purple-600' },
              { icon: Calendar, title: 'Easy', desc: 'Online scheduling', color: 'bg-orange-50 text-orange-600' },
            ].map(f => (
              <div key={f.title} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <div className={`inline-flex p-2.5 rounded-xl ${f.color} mb-3`}><f.icon className="h-5 w-5" /></div>
                <p className="font-semibold text-gray-800 text-sm">{f.title}</p>
                <p className="text-xs text-gray-400 mt-1">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Departments */}
      {departments.length > 0 && (
        <section className="py-16 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-8">Our Departments</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {departments.map((d: any) => (
                <div key={d.id} className="bg-gray-50 rounded-xl p-4 text-center hover:shadow-sm transition-shadow">
                  <Building2 className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                  <p className="font-medium text-sm text-gray-800">{d.name}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Doctors */}
      {doctors.length > 0 && (
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-8">Our Doctors</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {doctors.map((doc: any) => (
                <div key={doc.id} className="bg-white rounded-2xl p-5 border border-gray-100">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-blue-700 font-bold">{doc.user?.first_name?.[0]}{doc.user?.last_name?.[0]}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Dr. {doc.user?.first_name} {doc.user?.last_name}</p>
                      <p className="text-xs text-blue-600">{doc.specialization}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t">
                    <span>{doc.experience} yrs exp</span>
                    <span className="font-semibold text-gray-800">Rs. {doc.consultation_fee}</span>
                  </div>
                  <button onClick={handleBook}
                    className="w-full mt-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 flex items-center justify-center gap-1">
                    Book <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-12 pb-6 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <Heart className="h-6 w-6 text-blue-400 fill-blue-400" />
                <span className="font-bold text-lg">Medicare Connect</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
                Providing compassionate, high-quality healthcare to our community. Your health is our priority.
              </p>
            </div>
            <div>
              <p className="font-semibold text-sm mb-3 text-gray-300">Quick Links</p>
              <div className="space-y-2">
                <Link to="/login" className="block text-sm text-gray-400 hover:text-white">Login</Link>
                <Link to="/register" className="block text-sm text-gray-400 hover:text-white">Register</Link>
                <button onClick={handleBook} className="block text-sm text-gray-400 hover:text-white">Book Appointment</button>
              </div>
            </div>
            <div>
              <p className="font-semibold text-sm mb-3 text-gray-300">Contact</p>
              <div className="space-y-2 text-sm text-gray-400">
                <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 shrink-0" />Pokhara-12, Nepal</p>
                <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 shrink-0" />9866010370</p>
                <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 shrink-0" />sauravbaral61@gmail.com</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-5 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-500">© 2024 Medicare Connect Hospital Management System. All rights reserved.</p>
            <div className="flex gap-4 text-xs text-gray-500">
              <a href="#" className="hover:text-white">Privacy Policy</a>
              <a href="#" className="hover:text-white">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
