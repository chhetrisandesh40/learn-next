import { discoverValidationDepths } from "next/dist/server/app-render/instant-validation/instant-validation";
import Navbar from "../components/Navbar";


export default function Shop(){
    const links=[{label:"Product",href:'/product'},
        {label:"cart",href:'cart'}
    ]

    return(
        <>
        <Navbar brand={"KGS"} links={links} />
   <div>
    <h1>My world</h1>
    <p className="bg-black">I am learning web development,it is difficult and interesting at same time.</p>
    <img src=""></img>
    <div>
        <ul className="no-underline">
            <li>Football</li>
            <li>Cricket</li>
            <li>Basketball</li>
            <li>Volleyball</li>
        </ul>
<button className="bg-blue-500 hover:bg-amber-200">Shop Now</button>
<button className="bg-cyan-500">Contact</button>


    </div>
   </div>
   </>
    )
}