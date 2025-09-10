import React, { useRef, useState } from "react"
import { Button, Dropdown, Avatar, Menu } from "primereact"
import { useHistory, Link } from "react-router-dom"
import { HeaderSearch } from "./"
import * as translater from "./translater"
import { classNames } from "primereact/utils"
function Header(props) {
  const history = useHistory()
  const language = localStorage.getItem("language") || "th"
  const translate = translater.layout[1].header[language]
  const dropdown = [
    { id: "th", name: "ไทย", image: "/image/th.png" },
    { id: "en", name: "EN", image: "/image/en.png" },
  ]

  let items = [
    {
      template: () => {
        return (
          <>
            <div className="pl-4">
              <h5>{props.USER.role_name}</h5>
            </div>
          </>
        )
      },
    },
    {
      separator: true,
    },
    {
      label: translate.profile,
      icon: "pi pi-cog",
      command: () => { },
    },
    {
      separator: true,
    },
    {
      label: translate.logout,
      icon: "pi pi-sign-out",
      command: () => {
        props.handleLogout()
      },
    },
  ]
  const menuRef = useRef(null)
  const [isSeachActive, setSeach] = useState(false)
  const setSeachactive = () => {
    setSeach(!isSeachActive)
  }
  const optionTemplate = (option) => (
    <div className="option-item flex gap-2 p-0">
      <img className="w-4 option-image" src={option.image} alt={option.name} />
      <span className="option-text">{option.name}</span>
    </div>
  )
  const selectedCountryTemplate = (option, props) => {
    if (option) {
      return (
        <div className="option-item flex gap-2 p-0">
          <img className="w-4 option-image" src={option.image} alt={option.name} />
          <span className="option-text">{option.name}</span>
        </div>
      )
    }

    return <span>{props.placeholder}</span>
  }
  return (
    <div>
      <div className="h-14 ml-[0px] md:ml-[120px] flex flex-wrap justify-between bg-slate-200 z-[800]">
        <div className="md:hidden">
          <button
            onClick={() => {
              props.handleSidebarToggle()
            }}
            className=" text-white h-full pi pi-bars bg-slate-900 px-5"
          />
        </div>
        <div id="blank" className="hidden md:block "></div>
        <div className="hidden lg:flex justify-between items-center gap-10">
          <div>
            <Button
              onClick={() => window.open('http://localhost:2197', '_blank')}
              label="โปรแกรมระบบขึ้นทะเบียนสื่อ-หนังสือ"
              rounded
              size="small"
              className="bg-[#8BADD3] hover:bg-[#A6C3E4] text-white"
            />
          </div>
          <div>
            <Button
              onClick={() => window.open('http://localhost:2199', '_blank')}
              label="โปรแกรมระบบตู้หนังสือ"
              rounded
              size="small"
              className="bg-[#8BADD3] hover:bg-[#A6C3E4] text-white"
            />
          </div>
          <div>
            <Button
              onClick={() => window.open('http://localhost:2198', '_blank')}
                label="โปรแกรมระบบยืม-คืนหนังสือ"
              rounded
              size="small"
              className="bg-[#8BADD3] hover:bg-[#A6C3E4] text-white"
            />
          </div>
        </div>
        <div className="flex">
          <div className="lg:hidden flex">
            <Dropdown
              value={null}
              options={[
                { label: 'โปรแกรมระบบขึ้นทะเบียนสื่อ-หนังสือ', value: 'http://localhost:2197' },
                { label: 'โปรแกรมระบบยืม-คืนหนังสือ', value: 'http://localhost:2198' },
                { label: 'โปรแกรมระบบสถิติการเข้าใช้ห้องสมุด', value: 'http://localhost:2199' },
              ]}
              onChange={(e) => window.open(e.value, '_blank')}
              placeholder="เลือกระบบ"
              className="bg-[#8BADD3] hover:bg-[#A6C3E4] text-white rounded-full border-2 sm:w-56 w-full h-10 mt-2"
              pt={{ input: { className: "text-white" }, trigger: { className: "text-white" } }}
            />
          </div>
          <div className="flex items-center">
            <div className="flex gap-4">
              <Dropdown
                className="h-8 w-28 bg-transparent border-none text-xs"
                value={language}
                options={dropdown}
                onChange={(e) => {
                  localStorage.setItem("language", e.target.value)
                  window.location.reload()
                }}
                optionLabel="name"
                optionValue="id"
                pt={{ input: { className: "pt-2  " } }}
                itemTemplate={optionTemplate}
                valueTemplate={selectedCountryTemplate}
              />
              <div className="sm:flex flex-col mr-2 pr-4 hidden">
                <label className="text-sm text-right">{`${props.USER.firstname} ${props.USER.lastname}`}</label>
                <label className="text-xs text-color text-right">{props.USER.role_name}</label>
              </div>
            </div>
            <div
              className="flex items-center cursor-pointer"
              onClick={(event) => {
                menuRef.current.toggle(event)
              }}
            >
              <Avatar image="/image/my.png" shape="circle" className="mr-2">
                <Menu model={items} popup ref={menuRef} />
              </Avatar>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
export default Header
