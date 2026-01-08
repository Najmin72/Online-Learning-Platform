import React, { useState } from 'react'
import { assets } from '../../assets/assets'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'

const Footer = () => {
  const [email, setEmail] = useState('')

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (email) {
      toast.success('Successfully subscribed to newsletter!')
      setEmail('')
    } else {
      toast.error('Please enter a valid email')
    }
  }

  return (
    <footer className='bg-gray-900 text-gray-400 w-full mt-auto border-t border-gray-800'>
      <div className='max-w-7xl mx-auto px-6 py-10'>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8'>
          
          {/* Brand Section */}
          <div className='flex flex-col space-y-3'>
            <div className='flex items-center gap-2'>
              <img 
                src={assets.logo} 
                alt="EduLearn Logo" 
                className='w-10 h-10 object-contain'
              />
              <h3 className='text-lg font-semibold text-white'>EduLearn</h3>
            </div>
            <p className='text-sm text-gray-500 leading-relaxed'>
              Quality education for everyone, everywhere. Learn at your own pace with expert instructors.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className='font-semibold text-white mb-4 text-sm'>Quick Links</h4>
            <ul className='space-y-2 text-sm'>
              <li>
                <Link to="/" className='hover:text-white transition-colors'>
                  Home
                </Link>
              </li>
              <li>
                <Link to="/course-list" className='hover:text-white transition-colors'>
                  All Courses
                </Link>
              </li>
              <li>
                <Link to="/my-enrollments" className='hover:text-white transition-colors'>
                  My Enrollments
                </Link>
              </li>
              <li>
                <Link to="/profile" className='hover:text-white transition-colors'>
                  My Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className='font-semibold text-white mb-4 text-sm'>Legal</h4>
            <ul className='space-y-2 text-sm'>
              <li>
                <a href="#" className='hover:text-white transition-colors'>Privacy Policy</a>
              </li>
              <li>
                <a href="#" className='hover:text-white transition-colors'>Terms of Service</a>
              </li>
              <li>
                <a href="#" className='hover:text-white transition-colors'>Contact Us</a>
              </li>
              <li>
                <a href="#" className='hover:text-white transition-colors'>Help Center</a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className='font-semibold text-white mb-4 text-sm'>Newsletter</h4>
            <p className='text-sm text-gray-500 mb-4'>
              Subscribe to get updates on new courses and offers.
            </p>
            <form onSubmit={handleSubscribe} className='space-y-2'>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder='Your email address' 
                className='w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors'
              />
              <button 
                type='submit'
                className='w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded text-sm transition-colors'
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className='border-t border-gray-800 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500'>
          <p>© {new Date().getFullYear()} EduLearn. All rights reserved.</p>
          <div className='flex items-center gap-4'>
            <a href="#" className='hover:text-white transition-colors'>Privacy</a>
            <span>•</span>
            <a href="#" className='hover:text-white transition-colors'>Terms</a>
            <span>•</span>
            <a href="#" className='hover:text-white transition-colors'>Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
