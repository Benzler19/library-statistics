import React, { useState, useRef } from "react"
import { Dialog, Button, InputText, Dropdown, Toast } from "primereact"
import { useEffect } from "react"
import { RoleModel, UserModel } from "../../../models"
import { Enum, checkSubmit, UploadFile } from "../../../components/customComponent"
import * as translater from "../translator"
import Swal from "sweetalert2"
import Resizer from "react-image-file-resizer"

const role_model = new RoleModel()
const user_model = new UserModel()
const UserModal = (props) => {
  const language = localStorage.getItem("language") || "th"
  const translate = translater.member.manageModal[language]
  const [state, setState] = useState({
    prefix_id: "",
    username: "",
    password: "",
    role_id: "",
    firstname: "",
    lastname: "",
    email: "",
    tel: "",
    loading: false,
  })
  useEffect(() => {
    const fetchData = async () => {
      const role = await role_model.getRoleBy()
      const user = await user_model.getUserById({ user_id: props.id })
      const { user_id, username, prefix_id, firstname, lastname, email, tel, role_id, member_id } = user.data[0] || {}
      const userLastcode = await user_model.generateMemberLastCode({
        code: "US",
        digit: 5,
      })
      setState({
        ...state,
        userLastcode: userLastcode.data,
        role: role.data,
        prefix: Enum.prefix,
        check_ins: user.data.length > 0 ? 1 : 0,
        prefix_id,
        username,
        role_id,
        firstname,
        lastname,
        email,
        tel,
        member_id,
        user_id,
      })
    }
    fetchData()
  }, [])
  const toast = useRef(null)

  const handleClose = () => {
    props.onClose()
  }
  const resizeFile = (event) =>
    new Promise((resolve) => {
      const file = event.target.files[0]
      Resizer.imageFileResizer(
        file,
        300,
        300,
        "JPEG",
        100,
        0,
        (uri) => {
          setState({
            ...state,
            base64: uri,
          })
          resolve(uri)
        },
        "base64"
      )
    })
  const handleSubmit = (e) => {
    e.preventDefault()
    const dataObject = {
      prefix_id: state.prefix_id,
      member_id: state.userLastcode,
      username: state.username,
      password: state.password,
      role_id: state.role_id,
      firstname: state.firstname,
      lastname: state.lastname,
      email: state.email,
      tel: state.tel,
      user_id: state.user_id,
      base64:state.base64
    }
    if (
      checkSubmit(
        [
          { name: state.role_id, detail: "ประเภทผู้ใช้งาน" },
          { name: state.username, detail: "ชื่อผู้ใช้งาน" },
          { name: state.prefix_id, detail: "คำนำหน้า" },
          { name: state.firstname, detail: "ชื่อ" },
          { name: state.lastname, detail: "นามสกุล" },
        ],
        toast
      )
    ) {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        icon: "warning",
        showCancelButton: true,
      }).then(async ({ value }) => {
        if (value) {
          let res
          state.check_ins == 0 ? (res = await user_model.insertUser(dataObject)) : (res = await user_model.updateUserById(dataObject))
          if (res.require) {
            Swal.fire({
              title: state.check_ins === 0 ? "เพิ่มรายการแล้ว !" : "แก้ไขรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              handleClose()
            })
          } else {
            setState({ ...state, loading: false })
            Swal.fire({
              title: "เกิดข้อผิดพลาด !",
              text: "ไม่สามารถดำเนินการได้ !",
              icon: "error",
            })
          }
        }
      })
    }
  }

  return (
    <div>
      <Toast ref={toast} />
      <Dialog
        header={translate.header}
        visible={props.isShow}
        onHide={() => handleClose()}
        className="w-[60vh] "
        draggable={false}
        footer={() => (
          <>
            <Button severity="primary" className={"h-8"} label={translate.confirm} onClick={handleSubmit} />
            <Button type="" severity="secondary" outlined className={" h-8"} label={translate.cancel} onClick={() => handleClose()} />
          </>
        )}
        pt={{ header: { className: "text-center pb-0" }, content: { className: "" }, closeButton: { className: "hidden" } }}
      >
        <form
          onSubmit={(e) => {
            handleSubmit(e)
          }}
        >
          <div className="px-6 lg:px-8 *:flex *:flex-col *:pt-2">
            <div>
              <label className="">
                {translate.memberType} <i className="text-red-600">* </i>
              </label>
              <Dropdown
                className=" rounded-full h-8 p-0"
                placeholder={translate.memberTypePlace}
                value={state.role_id || ""}
                options={state.role}
                optionLabel="role_name"
                optionValue="role_id"
                onChange={(e) => setState({ ...state, role_id: e.target.value })}
                pt={{ input: { className: "p-1 px-4 text-left" } }}
              />
            </div>
            <div>
              <label>
                {translate.username} <i className="text-red-600">* </i>
              </label>
              <InputText
                className="rounded-full h-8"
                value={state.username || ""}
                autoComplete="username"
                onChange={(e) => setState({ ...state, username: e.target.value })}
              />
            </div>
            <div>
              <label>
                {translate.password} <i className="text-red-600">* </i>
              </label>
              <input
                type="password"
                className="rounded-full h-8 p-inputtext"
                autoComplete="new-password"
                onChange={(e) => setState({ ...state, password: e.target.value })}
              />
            </div>
            <div>
              <label>
                {translate.prefix} <i className="text-red-600">* </i>
              </label>
              <Dropdown
                className=" rounded-full h-8 p-0"
                placeholder={translate.prefix}
                pt={{ input: { className: "p-1 px-4 text-left" } }}
                value={state.prefix_id}
                onChange={(e) => setState({ ...state, prefix_id: e.target.value })}
                options={state.prefix}
                optionLabel="name"
                optionValue="id"
              />
            </div>
            <div>
              <label>
                {translate.firstname} <i className="text-red-600">* </i>
              </label>
              <InputText
                className="rounded-full h-8"
                value={state.firstname || ""}
                onChange={(e) => setState({ ...state, firstname: e.target.value })}
              />
            </div>
            <div>
              <label>
                {translate.lastname} <i className="text-red-600">* </i>
              </label>
              <InputText
                className="rounded-full h-8"
                value={state.lastname || ""}
                onChange={(e) => setState({ ...state, lastname: e.target.value })}
              />
            </div>
            <div>
              <label>{translate.email}</label>
              <InputText className="rounded-full h-8" value={state.email || ""} onChange={(e) => setState({ ...state, email: e.target.value })} />
            </div>
            <div>
              <label>{translate.tel}</label>
              <InputText className="rounded-full h-8" value={state.tel || ""} onChange={(e) => setState({ ...state, tel: e.target.value })} />
            </div>
            <UploadFile onChange={resizeFile} />
          </div>
        </form>
      </Dialog>
    </div>
  )
}

export default UserModal
