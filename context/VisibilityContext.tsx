// // context/VisibilityContext.tsx
// 'use client';

// import React, { createContext, useContext, useState } from 'react';

// interface VisibilityContextType {
//   showDashboard: boolean;
//   showAdmin: boolean;
//   showAuth: boolean;
//   setVisibility: (sections: {
//     dashboard?: boolean;
//     admin?: boolean;
//     auth?: boolean;
//   }) => void;
// }

// const VisibilityContext = createContext<VisibilityContextType | undefined>(undefined);

// export const VisibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [visibility, setVisibilityState] = useState({
//     showDashboard: true,
//     showAdmin: true,
//     showAuth: true,
//   });

//   const setVisibility = (sections: {
//     dashboard?: boolean;
//     admin?: boolean;
//     auth?: boolean;
//   }) => {
//     setVisibilityState(prev => ({ ...prev, ...sections }));
//   };

//   return (
//     <VisibilityContext.Provider value={{ ...visibility, setVisibility }}>
//       {children}
//     </VisibilityContext.Provider>
//   );
// };

// export const useVisibility = () => {
//   const context = useContext(VisibilityContext);
//   if (context === undefined) {
//     throw new Error('useVisibility must be used within a VisibilityProvider');
//   }
//   return context;
// };