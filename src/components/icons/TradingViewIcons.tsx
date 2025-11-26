
import React from 'react';

export const LongPositionIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 28 28"
    width="20"
    height="20"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeLinecap="round">
      <path d="M12 20.5h11m-14 0h2m-5-6h11m-14 0h2m-2-6h17m-20 0h2"></path>
      <path
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M9 11.5l3-3 3 3"
      ></path>
      <path d="M12 8.5v6"></path>
    </g>
  </svg>
);

export const ShortPositionIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 28 28"
    width="20"
    height="20"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeLinecap="round">
      <path d="M12 20.5h11m-14 0h2m-5-6h11m-14 0h2m-2-6h17m-20 0h2"></path>
      <path
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M9 14.5l3 3 3-3"
      ></path>
      <path d="M12 17.5v-6"></path>
    </g>
  </svg>
);
