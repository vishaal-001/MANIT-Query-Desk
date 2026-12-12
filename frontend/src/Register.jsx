import { useEffect, useState, useRef } from "react";
import webService from "./services/WebService";

export default function Register() {

  const [constants, setConstants] = useState(undefined);
  const [msg,setMsg] = useState("");

  const nameRef = useRef();
  const emailRef = useRef();
  const passRef = useRef();
  const roleRef = useRef();
  const deptRef = useRef();

  useEffect(() => {
    loadConstants();
  }, []);

  const loadConstants = async () => {
    const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:1432"}/acrodesk/constants`);
    const response = await res.json();
    if (response.status) {
      setConstants(response.data);
    };


  }

  const register = async (evt) => {
    evt.preventDefault();
    const obj = {
      name: nameRef.current.value,
      email: emailRef.current.value,
      password: passRef.current.value,
      department: deptRef.current.value,
      role: roleRef.current.value
    }
    const response = await webService.postCall(webService.URLS.REGISTER,obj);
    if(response.status){
      evt.target.reset();
    }
    setMsg(response.msg);

  }

  return <>
    <section className="page-heading">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="header-text">
              <h4>Welcome User</h4>
              <h1>User Registeration</h1>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="contact-us">
      <div className="container">
        <div className="row">
          <form id="contact" onSubmit={register}>
            <div className="row">
              <div className="col-lg-12">
                <div className="section-heading">
                  <h6>Register Here</h6>
                </div>
              </div>
              <div className="col-lg-12">
                <fieldset>
                  <input type="text" placeholder="Name" ref={nameRef} required />
                </fieldset>
              </div>
              <div className="col-lg-12">
                <fieldset>
                  <input type="email" placeholder="Email" ref={emailRef} required />
                </fieldset>
              </div>
              <div className="col-lg-12">
                <fieldset>
                  <input type="password" placeholder="Password" ref={passRef} required />
                </fieldset>
              </div>
              <div className="col-lg-12">
                <fieldset>
                  <select required ref={deptRef}>
                    <option value="">Choose Department</option>
                    {constants?.departments.map(dp => <option>{dp}</option>)}
                  </select>
                </fieldset>
              </div>
              <div className="col-lg-12">
                <fieldset>
                  <select required ref={roleRef}>
                    <option value="">Choose Role</option>
                    {constants?.roles.map(rl => <option key={rl} value={rl}>{rl}</option>)}
                  </select>
                </fieldset>
              </div>

              <div className="col-lg-12">
                <fieldset>
                  <b className="text-danger">{msg}</b>
                  <button type="submit" id="form-submit" className="main-gradient-button">Register</button>
                </fieldset>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>

  </>
}
