
import React from 'react';
import logos from '../components/image/logo.png';

const Logo: React.FC = () => (
  <><img src={logos} alt="Logo" width={80} height={60} />
  
    <svg width="0.5" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* <path d="M10 10H50V20H10V10Z" fill="black" />
      <path d="M10 25H50V35H10V25Z" fill="black" />
      <path d="M10 40H50V50H10V40Z" fill="black" /> */}
      <path d="M10 10V35H20V20H10V10Z" fill="#caff70" />
      {/* <path d="M10 10V35" stroke="black" strokeWidth="5" strokeLinecap="square" />
      <path d="M50 25V50" stroke="black" strokeWidth="5" strokeLinecap="square" /> */}
    </svg></>
);

export default Logo;
