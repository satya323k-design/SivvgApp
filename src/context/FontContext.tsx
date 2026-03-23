
import React, { createContext, useContext, useState } from "react";
/* 1️⃣ Create Context */
const FontContext = createContext<any>(null);      //Creates a global store for font data.

/* 2️⃣ Provider Component */
export const FontProvider = ({ children }: { children: React.ReactNode }) => {
//export const FontProvider = ({ children }: any) => {
  const [fontFamily, setFontFamily] = useState("Lato");
  const [fontSize, setFontSize] = useState(16);

  return (
    <FontContext.Provider
      value={{
        fontFamily,
        fontSize,
        setFontFamily,
        setFontSize,
      }}
    >
      {children}
    </FontContext.Provider>
  );
};

/* 3️⃣ Custom Hook */
export const useFont = () => {       //Allows any screen to read or change font values
  return useContext(FontContext);
};

