import React, { useState } from "react"
import { Dialog, Button, InputText } from "primereact"
import { AttachmentModel } from "../../../models"
import jsPDF from "jspdf"
import "jspdf-autotable"
import JsBarcode from "jsbarcode"
import "./font-normal"
import DateFormat from "../../../utils/date-format"
import * as translater from "../translator"
const attachment_model = new AttachmentModel()

const BarcodeModal = (props) => {
  const language = localStorage.getItem("language") || "th"
  const translate = translater.member.barcodeModal[language]
  const handleClose = () => {
    props.onClose()
  }

  const pdfPrint = async (arrayData) => {
    for (let i = 0; i < arrayData.length; i++) {
      const item = arrayData[i]
      const attachment = await attachment_model.getAttachmentByRefId({ ref_id: item.user_id })
      item.base64 = attachment.data[0]?.base64 ?? "/image/preview-pic.png"
    }
    const date = new Date()
    const currentDate = DateFormat.toFormat(date, "DD-MM-YYYY")
    const newDate = new Date(date)
    newDate.setFullYear(date.getFullYear() + 3)
    const expirationDate = DateFormat.toFormat(newDate, "DD-MM-YYYY")
    const doc = new jsPDF()
    doc.setFont("THSARABUN_0", "normal")
    const pageHeight = doc.internal.pageSize.height
    const startX = 15
    const startY = 5
    const cellWidth = 53
    const cellHeight = 30
    const marginX = 10
    const marginY = 0
    const fontSize = 10
    let currentX = startX
    let currentY = startY + cellHeight + fontSize
    let totalHeight = 0
    arrayData.forEach((item, index) => {
      if (currentY + cellHeight + marginY + fontSize > pageHeight) {
        doc.addPage()
        currentY = startY + 50
        totalHeight = 0
      }
      doc.rect(currentX, currentY - cellHeight, cellWidth, cellHeight)
      const imageWidth = 10
      const imageHeight = 10
      
      const textX = currentX + imageWidth + 10
      doc.setFontSize(15)
      doc.text(item.name, textX + 6 , currentY - cellHeight + 5 , 'center')
      const barcodeX = currentX + 2
      const barcodeY = currentY - 43
      const barcodeWidth = 50
      const barcodeHeight = 18
      doc.text(item.code, textX + 7 , currentY - cellHeight + 28 , 'center')

      const canvas = document.createElement("canvas")
      JsBarcode(canvas, item.code.toString(), {
        format: "CODE128",
        displayValue: false,
      });
      
      const barcodeDataURL = canvas.toDataURL()

      doc.addImage(barcodeDataURL, "PNG", barcodeX, barcodeY + 20, barcodeWidth, barcodeHeight)
      totalHeight += cellHeight + marginY + fontSize
      currentX += cellWidth + marginX
      if ((index + 1) % 3 === 0) {
        currentX = startX
        currentY += cellHeight + marginY + fontSize
      }
    })
    doc.output("save", "barcodeCard.pdf")
    handleClose()
  }

  return (
    <div>
      <Dialog
        header={translate.header}
        visible={props.isShow}
        onHide={() => handleClose()}
        className="w-[60vh] "
        draggable={false}
        footer={() => (
          <>
            <Button severity="primary" className={"h-8"} label={translate.confirm} onClick={() => pdfPrint(props.list)} />
            <Button type="" severity="secondary" outlined className={" h-8"} label={translate.cancel} onClick={() => handleClose()} />
          </>
        )}
        pt={{ header: { className: "text-center p-y" }, content: { className: "" }, closeButton: { className: "hidden" } }}
      >
        <div className="flex justify-between">
          <label>{translate.printData}</label>
        </div>
        <div className="grid grid-cols-3 justify-between">
          {props.list.map((item, idx) => (
            <label key={idx}>{item.code}</label>
          ))}
        </div>
      </Dialog>
    </div>
  )
}

export default BarcodeModal
