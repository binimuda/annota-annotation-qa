import {Component,type ReactNode} from 'react'
export default class Boundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false}
 static getDerivedStateFromError(){return{failed:true}}
 render(){return this.state.failed?<div role="alert" className="p-6"><p>Something went wrong. Your saved data was not changed.</p><button className="ctl mt-3" onClick={()=>location.reload()}>Reload</button></div>:this.props.children}
}
