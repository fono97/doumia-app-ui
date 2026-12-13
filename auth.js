import React, { createContext, useContext, useState } from 'react';

// Account state shared by every screen.
// DEMO ONLY: accounts live in memory. Replace signUp / logIn / logOut with calls to your backend,
// and hash the password and the 6-digit code SERVER-SIDE (never store them in clear text).
const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { first, last, gender, phone, country }
  const [db, setDb] = useState([]);
  const signUp = (u) => { // u: { first, last, gender, country, digits, phone, password, pin }
    const account = { ...u };
    setDb((d) => [...d, account]);
    setUser(account);
    return account;
  };
  const logIn = (country, digits, password) => {
    const found = db.find((a) => a.country === country && a.digits === digits && a.password === password);
    if (found) setUser(found);
    return found || null;
  };
  // Demo social sign-in. A real build opens Google / Facebook / Apple, receives the verified profile and sends its token to your backend.
  const socialLogIn = (provider) => { const found = db.find((a) => a.provider === provider); if (found) setUser(found); return found || null; };
  const logOut = () => setUser(null);
  return <Ctx.Provider value={{ user, signUp, logIn, socialLogIn, logOut }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
