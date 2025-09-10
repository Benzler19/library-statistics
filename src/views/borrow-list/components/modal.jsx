import React, { useState, useEffect } from "react"
import { Dialog, Button, InputText } from "primereact"
import * as translater from "./translater-modal"
import { FeeModel } from "../../../models"
import Swal from "sweetalert2"
const fee_model = new FeeModel()
const language = localStorage.getItem("language") || "th"
const translate = translater.modal[language]
const Modal = ({ isShow, onClose }) => {
  const [state, setState] = useState({
    fee: 0,
  })

  useEffect(() => {
    const fetchData = async () => {
      const fees = await fee_model.getFeeBy()
      let {fee_id,fee} = fees.data[0] || {}
      setState({fee_id,fee})
      
    }
    fetchData()

    return () => {}
  }, [])
  const handleClose = () => onClose()

  const _onSubmit = async () => {
      Swal.fire({
        title: translate.modalSure,
        icon: "warning",
        showCancelButton: true,
      }).then(async ({ value }) => {
        if (value) {
          let res = await fee_model.insertFee({fee_id:state.fee_id,fee:state.fee})
          if (res.require) {
            Swal.fire({
              title: state.check_ins == 0 ? translate.modalAdd : translate.modalEdit,
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              location.reload();
            });
          } else {
            setState({ ...state, loading: false });
            Swal.fire({
              title: translate.modalProblem,
              text: translate.modalNot,
              icon: "error",
            });
          }
        }
      });
  };
  return (
    <div>
      <Dialog
        header={translate.title}
        className="w-[78vh]"
        visible={isShow}
        onHide={() => handleClose()}
        draggable={false}
        footer={() => (
          <>
            <Button severity="primary" size="small" className="m-1" label={translate.confirm} onClick={_onSubmit} />
            <Button severity="secondary" size="small" outlined className="m-1" label={translate.back} onClick={handleClose} />
          </>
        )}
      >
        <div className="flex justify-between ">
          <label>{translate.fee}</label> <InputText value={state.fee || ''} className="h-8" onChange={(e) => setState({ ...state, fee:e.target.value })} />
        </div>
      </Dialog>
    </div>
  )
}

export default Modal
