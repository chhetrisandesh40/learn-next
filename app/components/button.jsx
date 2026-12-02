"use client";

import { useState } from "react";

export default function Button(){
    const [count, setCount] = useState(0);
    return(
        <>
        <button className="border cursor-pointer bg-sky-600 hover:bg-amber-400" onClick={()=>setCount(count+1)}>Click me </button>
       
        <p>
            You Click me {count} times.
        </p>
        </>
    )
}