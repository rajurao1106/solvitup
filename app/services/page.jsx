import React from 'react'
import Services from '../home/Services'
import CTA from '../home/CTA'
import Navbar from '@/layout/Navbar'

export default function page() {
  return (
    <div>
        <Navbar/>
      <Services/>
      <CTA/>
    </div>
  )
}
