import React, { useState } from "react"
import { Button, InputText } from "primereact"
import { AuthConsumer } from "../../role-access/authContext"

const Login = () => {
  const [state, setState] = React.useState({
    username: "",
    password: "",
  })
  return (
    <AuthConsumer>
      {({ _handleLogin }) => (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            _handleLogin(state)
          }}
        >
          <div className="bg-gradient-to-t from-slate-50  to-pink-500">
            <div className="flex justify-center items-center min-h-screen backdrop-blur-[1px]">
              <div className="sm:grid bg-slate-100 rounded-3xl w-full sm:w-[75rem] sm:grid-cols-2 sm:py-10 sm:pl-4 ">
                <div className=" bg-[url('/image/bg-left-login.png')]  bg-contain bg-no-repeat "></div>
                <div className="  p-4 sm:p-10 ">
                  <img src="/image/muangyang.png" alt="" className="m-auto w-40 rounded-full" />
                  <label className="flex justify-center items-center text-2xl mt-2 font-black">ระบบสถิติการเข้าใช้ห้องสมุด</label>
                  <div className="flex flex-col *:mt-2 ">
                    <label> ชื่อผู้ใช้งาน</label>
                    <div className="relative">
                      <i className="pi pi-user absolute translate-y-1.5"></i>
                      <InputText
                        className="h-8  bg-transparent border-b-2 border-slate-500 outline-none w-full pl-6"
                        unstyled={true}
                        onChange={(e) => {
                          setState({ ...state, username: e.target.value })
                        }}
                      />
                    </div>
                    <label> รหัสผ่าน</label>
                    <div className="relative">
                      <i className="pi pi-key absolute translate-y-1.5"></i>
                      <input
                        type="password"
                        className="h-8  bg-transparent border-b-2 border-slate-500 outline-none pl-6 w-full"
                        onChange={(e) => {
                          setState({ ...state, password: e.target.value })
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex ">
                    <Button
                      label="เข้าสู่ระบบ"
                      type="submit"
                      className="mt-5 m-auto rounded-full w-[10rem] h-[2.5rem] bg-pink-500 border-none hover:bg-pink-700"
                    />
                    <Button label="ลืมรหัสผ่าน" text className="mt-5 m-auto rounded-full w-[10rem] h-[2.5rem] " />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </AuthConsumer>
  )
}

export default Login
