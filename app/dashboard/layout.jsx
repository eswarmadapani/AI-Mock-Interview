import React from 'react'
import Header from '@/components/Header'

export const dynamic = "force-dynamic";

function Dashboardlayout({children}) {
  return (
    <div className='dark:bg-gray-900 min-h-screen'>
      <Header/>
      <div className='mx-5 md:mx-20 lg:mx-36'>
        {children}
      </div>
    </div>
  )
}

export default Dashboardlayout
