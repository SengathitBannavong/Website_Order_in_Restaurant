import { createContext } from "react";

export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
    const url  = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/+$/, "");

    const contextValue = {
        // data
        url,
    }

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    );
}

export default StoreContextProvider;