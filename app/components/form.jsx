"use client";

import { useEffect, useState } from "react";

export default function Form(){
 const [input,setInput]=useState(0);
    return(
       <>

        <input 
         value={input}
         onChange={(e)=>setInput(e.target.value)}
         placeholder="Enter Your Text" 
        className="border p-2"
        />
        <p>
            You typed {input}
        </p>
        </>

    )
}



