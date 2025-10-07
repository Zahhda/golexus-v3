import React from 'react'
import { assets } from '../../assets/assets'
import Image from 'next/image'
import { useAppContext } from '@/context/AppContext'
import { useRouter } from 'next/navigation'

const Navbar = () => {

  const { user } = useAppContext()
  const router = useRouter()

  const handleLogout = () => {
    // Clear user session and redirect to home
    window.location.href = '/'
  }

  return (
    <div className='flex items-center px-4 md:px-8 py-3 justify-between border-b bg-yellow-50'>
      <Image 
        onClick={() => router.push('/')} 
        className='w-28 lg:w-32 cursor-pointer' 
        src={assets.logo} 
        alt="Go Luxus Logo" 
        width={128} 
        height={48} 
      />
      <div className="flex items-center gap-4">
        <div className="hidden md:block">
          <span className="text-sm text-gray-600">Welcome, {user?.firstName || 'Hotel Manager'}</span>
        </div>
        <button 
          onClick={handleLogout}
          className='bg-gray-600 hover:bg-gray-700 text-white px-5 py-2 sm:px-7 sm:py-2 rounded-full text-xs sm:text-sm transition-colors'
        >
          Logout
        </button>
      </div>
    </div>
  )
}

export default Navbar
