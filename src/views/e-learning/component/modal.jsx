import React, { useState, useEffect, useRef } from "react";
import { Dialog, InputText, Toast, Button, InputTextarea } from "primereact";
import Swal from "sweetalert2";
import "./swal.css"
import { ElearningModel, UploadModel, AttachmentModel } from '../../../models'
import { translateElearn } from "./translater";

const language = localStorage.getItem("language") || "th"
const translate = translateElearn.modal[language];

const e_learning_model = new ElearningModel()
const upload_model = new UploadModel()
const attachment_model = new AttachmentModel()

let user_data = localStorage.getItem("session-user");
const { firstname, lastname } = JSON.parse(user_data);
const Modal = ({ onClose, show, id }) => {

    const toast = useRef(null);
    const inputRef = React.useRef();
    const [source, setSource] = React.useState();
    const [state, setState] = useState({
        globalFilter: "",
        e_learning_table_uuid: "",
        e_learning_table_name: "",
        title: "",
        description: "",
        check_ins: 0,
        loading: true,
        file: null,
    });
    const _fetchData = async () => {
        let e_learning = await e_learning_model.getElearningById({ e_learning_table_uuid: id })
        let att_id = await attachment_model.getAttachmentByRefId({ ref_id: id })
        let { attachment_id, ref_id, ref_vdo } = att_id.data[0] || {}
        let { e_learning_table_uuid, e_learning_name, title, file, description } = e_learning.data[0] || {}
        setState({
            ...state,
            e_learning_table_uuid,
            e_learning_name,
            title,
            file,
            check_ins: e_learning.data.length > 0 ? 1 : 0,
            attachment_id,
            ref_id,
            ref_vdo,
            description,
        });
    };
    useEffect(() => {
        _fetchData();

    }, [show]);
    const handleClose = () => onClose();

    const _onSubmit = async () => {
        let value_data = {
            attachment: [
                {
                    ref_id: state.e_learning_table_uuid,
                    ref_vdo: state.uniqueName,
                    user_id: firstname + " " + lastname,
                },
            ],
            e_learning_table_uuid: state.e_learning_table_uuid,
            e_learning_name: state.e_learning_name,
            title: state.title,
            file: state.file,
            description: state.description,
            create_by: firstname + " " + lastname,
            update_by: firstname + " " + lastname,
        }
        if (_checkSubmit()) {
            Swal.fire({
                title: translate.modalSure,
                icon: "warning",
                showCancelButton: true,
            }).then(async ({ value }) => {
                if (value) {
                    let res;
                    let ins_vdo;
                    if (state.check_ins == 0) {
                        res = await e_learning_model.insertElearning(value_data);
                        ins_vdo = await upload_model.insertUpload(state.formData);
                    } else {
                        res = await e_learning_model.updateElearningById(value_data);
                        ins_vdo = await upload_model.insertUpload(state.formData);
                    }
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
            })
        }
    };

    const _checkSubmit = () => {
        if (state.e_learning_name === "" || state.e_learning_name === undefined) {
            Swal.fire({
                title: translate.modalChkName,
                icon: "warning",
            })
            return false
        }  if (state.title === "" || state.title === undefined) {
            Swal.fire({
                title: translate.modalChkTitle,
                icon: "warning",
            })
            return false
        }else {
            return true
        }
    }

    const header = () => (
        <div className="p-1 flex justify-between items-center px-3 ">
            <label className="text-md font-light">{translate.modalName}</label>
        </div>
    )

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        const timestamp = new Date().getTime();
        const uniqueName = `${timestamp}_${file.name}`;
        const formData = new FormData();
        formData.append('file', file, uniqueName);
        const url = URL.createObjectURL(file);
        setSource(url);
        setState({ ...state, file, formData, uniqueName });
    };

    const handleChoose = (event) => {
        inputRef.current.click();
    };

    return (
        <div>
            <Toast ref={toast} />
            <Dialog
                className="z-auto"
                header={header}
                visible={show}
                style={{ width: "100vh", height: "80vh" }}
                onHide={handleClose}
                draggable={false}
                footer={() => (
                    <>
                        <Button severity="primary" className="m-1" label={translate.modalSubmit} onClick={(_onSubmit)} />
                        <Button severity="danger" className="m-1" label={translate.modalCancel} onClick={handleClose} />
                    </>
                )}
            >
                <div className="grid grid-cols-2 gap-4">
                    <div className="mt-2">
                        <label>{translate.modalTitle}</label>
                        <InputText
                            className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
                            value={state.title || ''}
                            onChange={(e) => setState({ ...state, title: e.target.value })}
                            placeholder="กรุณาระบุหัวข้อสื่อการสอน"
                        />
                    </div>
                    <div className="mt-2">
                        <label>{translate.modalLearning}</label>
                        <InputText
                            className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
                            value={state.e_learning_name || ''}
                            onChange={(e) => setState({ ...state, e_learning_name: e.target.value })}
                            placeholder="กรุณาระบุชื่อสื่อการสอน"
                        />
                    </div>
                </div>
                <div className="mt-2">
                    <label>{translate.modalDescription}</label>
                    <InputTextarea
                        className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
                        value={state.description || ''}
                        onChange={(e) => setState({ ...state, description: e.target.value })}
                        placeholder="เพิ่มคำอธิบาย"
                    />
                </div>
                <div className="flex justify-center items-center mt-8">
                    <div className="VideoInput">
                        <label
                            htmlFor="fileInput"
                            className="mr-2 cursor-pointer inline-flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition duration-200 ease-in-out">
                            <span className="mr-2">{translate.modalVideo}</span>
                            <input
                                ref={inputRef}
                                id="fileInput"
                                type="file"
                                className="hidden"
                                onChange={handleFileChange}
                                accept=".mov,.mp4"
                            />
                        </label>
                        {!source && <button onClick={handleChoose}>{translate.modalUpload}</button>}
                        {source && (
                            <video
                                className="VideoInput_video"
                                width="100%"
                                controls
                                src={source}
                            />
                        )}
                        <div className="VideoInput_footer mt-6">{source || ""}</div>
                    </div>
                </div>
            </Dialog>
        </div>
    );
};

export default Modal;
