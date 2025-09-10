import React, { useEffect, useState, useRef } from "react";
import { Dialog, InputText, Toast, Button, MultiSelect } from "primereact";
import Swal from "sweetalert2";
import { BookModel, CaseModel, SubcaseModel } from "../../../models";
import { translateBook } from "./translater";

const language = localStorage.getItem("language") || "th";
const translate = translateBook.modal[language];
const case_model = new CaseModel();
const subcase_model = new SubcaseModel();
const book_model = new BookModel();
const user_data = JSON.parse(localStorage.getItem("session-user"));
const { firstname, lastname } = user_data;

const Modal = ({ onClose, show, case_table_uuid, type, rowData }) => {
  const toast = useRef(null);
  const [state, setState] = useState({
    case_name: "",
    description: "",
    case_id: "",
    subcase_name: "",
    subcase_id: "",
    book: [],
    book_name: [],
    book_id: "",
    datafilter: [],
    isUpdate: false,
  });

  useEffect(() => {
    if (show) {
      _fetchData();
    } else {
      resetState();
    }
  }, [show, rowData, type]);

  const _fetchData = async () => {
    try {
      let book = await book_model.getBookBy();
      setState((prevState) => ({ ...prevState, book }));

      if (rowData) {
        if (type === "case") {
          setState((prevState) => ({
            ...prevState,
            case_name: rowData.case_name,
            description: rowData.description,
            case_id: rowData.case_id,
            isUpdate: true,
          }));
        } else if (type === "updateSubcase") {
          setState((prevState) => ({
            ...prevState,
            subcase_name: rowData.subcase_name,
            subcase_id: rowData.subcase_id,
            book_name: rowData.book_table_uuid ? [rowData.book_table_uuid] : [],
            book_id: rowData.book_id || "",
            isUpdate: true,
          }));
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const resetState = () => {
    setState({
      case_name: "",
      description:"",
      case_id: "",
      subcase_name: "",
      subcase_id: "",
      book: [],
      book_name: [],
      book_id: "",
      datafilter: [],
      isUpdate: false,
    });
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const _onSubmit = async () => {
    if (_checkSubmit()) {
      Swal.fire({
        title: translate.modalSure,
        icon: "warning",
        showCancelButton: true,
      }).then(async ({ value }) => {
        if (value) {
          let res;
          if (type === "case") {
            const caseData = {
              case_name: state.case_name,
              description: state.description,
              create_by: `${firstname} ${lastname}`,
              update_by: `${firstname} ${lastname}`,
            };
            res = state.isUpdate
              ? await case_model.updateCaseById({
                  ...caseData,
                  case_table_uuid: rowData.case_table_uuid,
                })
              : await case_model.insertCase(caseData);
          } else {
            const subcaseDataArray = state.book_name.map((bookTableUuid) => ({
              subcase_id: state.subcase_id,
              subcase_name: state.subcase_name,
              case_table_uuid: case_table_uuid,
              book_table_uuid: bookTableUuid,
              create_by: `${firstname} ${lastname}`,
              update_by: `${firstname} ${lastname}`,
            }));

            try {
              for (const subcaseData of subcaseDataArray) {
                res = state.isUpdate
                  ? await subcase_model.updateSubcaseById({
                      ...subcaseData,
                      subcase_table_uuid: rowData.subcase_table_uuid,
                    })
                  : await subcase_model.insertSubcase(subcaseData);

                if (!res.require) {
                  Swal.fire({
                    title: translate.modalProblem,
                    text: translate.modalNot,
                    icon: "error",
                  });
                  return;
                }
              }

              Swal.fire({
                title: state.isUpdate
                  ? translate.modalEdit
                  : translate.modalAdd,
                icon: "success",
                showConfirmButton: false,
                timer: 2000,
              }).then(() => {
                handleClose();
                window.location.reload(); // รีเฟรชหน้าเว็บหลังจากปิดโมดอล
              });
            } catch (error) {
              console.error("Error submitting subcase data:", error);
              Swal.fire({
                title: translate.modalProblem,
                text: translate.modalNot,
                icon: "error",
              });
            }
          }

          if (res && res.require) {
            Swal.fire({
              title: state.isUpdate ? translate.modalEdit : translate.modalAdd,
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then(() => {
              handleClose();
              window.location.reload(); // รีเฟรชหน้าเว็บหลังจากปิดโมดอล
            });
          } else if (!res.require) {
            Swal.fire({
              title: translate.modalProblem,
              text: translate.modalNot,
              icon: "error",
            });
          }
        }
      });
    }
  };

  const _checkSubmit = () => {
    const fieldToCheck = type === "case" ? state.case_name : state.subcase_name;
    if (!fieldToCheck) {
      Swal.fire({
        title: translate.modalChkName,
        icon: "warning",
      });
      return false;
    }
    return true;
  };

  const bookOptions =
    state.book.data?.map((book) => ({
      label: book.book_name,
      value: book.book_table_uuid,
      value1: book.book_id,
    })) || [];

  const header = () => (
    <div className="p-1 flex justify-between items-center">
      <label className="text-md font-light">
        {type === "case"
          ? state.isUpdate
            ? translate.modlaEditCase
            : translate.modalInsertCase
          : state.isUpdate
          ? translate.modalEditSubcase
          : translate.modalSubcase}
      </label>
    </div>
  );

  return (
    <div>
      <Toast ref={toast} />
      <Dialog
        header={header}
        visible={show}
        style={{ width: "70vw" }}
        onHide={handleClose}
        footer={() => (
          <>
            <Button
              severity="primary"
              label={translate.modalSubmit}
              onClick={_onSubmit}
            />
            <Button
              severity="danger"
              label={translate.modalCancel}
              onClick={handleClose}
            />
          </>
        )}
      >
        <div className="mt-2">
          <label>
            {type === "case" ? translate.modalCase : translate.modalDataCase}
          </label>
          <InputText
            className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
            value={type === "case" ? state.case_name : state.subcase_name}
            onChange={(e) =>
              setState({
                ...state,
                [type === "case" ? "case_name" : "subcase_name"]:
                  e.target.value,
              })
            }
            placeholder={`${type === "case" ? translate.modalCasetext : translate.modalname}`}          />
          {type === "case" && (
            <>
              <label>{translate.modalDescription}</label>
              <InputText
                className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
                value={state.description}
                onChange={(e) =>
                  setState({
                    ...state,
                    description: e.target.value,
                  })
                }
                placeholder={translate.modalDescriptionsubname}
              />
            </>
          )}
          {type !== "case" && (
            <div className="flex flex-wrap gap-2">
              <div className="flex-grow">
                <MultiSelect
                  className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
                  value={state.book_name}
                  options={bookOptions}
                  onChange={(e) => {
                    const selectedBooks = e.value;
                    const selectedBookIds = e.value.map((val) => {
                      const selectedOption = bookOptions.find(
                        (option) => option.value === val
                      );
                      return selectedOption ? selectedOption.value1 : "";
                    });
                    setState((prevState) => ({
                      ...prevState,
                      book_name: selectedBooks,
                      book_id: selectedBookIds.join(", "),
                    }));
                  }}
                  optionLabel="label"
                  placeholder={translate.modalSelectBook}
                  disabled={type !== "subcase"}
                />
              </div>
              <InputText
                className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
                value={state.book_id}
                disabled
                placeholder={translate.modalbookId}
              />
            </div>
          )}
        </div>
      </Dialog>
    </div>
  );
};

export default Modal;
