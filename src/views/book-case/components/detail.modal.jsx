import React, { useState, useEffect, useRef } from "react";
import { Dialog, InputText, Toast, Button, Dropdown, Image, Chips, InputTextarea, RadioButton } from "primereact";
import Resizer from 'react-image-file-resizer';
import { Calendar } from "primereact/calendar";
import Image_null from '../../../assets/img_null.jpeg'
import { BookModel } from '../../../models'
import "./font-normal";
import * as translater from "../translator";
import { Enum, CalendarThai } from "../../../components/customComponent";

let user_data = localStorage.getItem("session-user");
const { firstname, lastname } = JSON.parse(user_data);
const book_model = new BookModel()
export const book_type = [
  { id: "1", name: "หนังสือ", en: "Book" },
  { id: "2", name: "วารสาร", en: "Periodical" },
  { id: "3", name: "โสตทัศนวัสดุ", en: "Audiovisual materials" },
];

const BarcodeModal = (props) => {
  CalendarThai();
  const toast = useRef(null);
  const initialState = {
    globalFilter: "",
    book: [],
    filter: [],
    enumCategory: Enum.category,
    enumSubCategory: Enum.sub_category,
    enumBookType: Enum.book_type,
    enumTypeRef: Enum.type_reference,
    enumBookLanguage: Enum.book_language,
    check_ins: 0,
    loading: true,
  };
  const [state, setState] = useState(initialState);
  const language = localStorage.getItem("language") || "th";
  const translate = translater.book_case.barcodeModal[language];

  useEffect(() => {
    const fetchData = async () => {
      if (props.idx) {
        let book = await book_model.getBookById({ book_table_uuid: props.idx });
        setState({
          ...state,
          book: {
            ...book.data[0],
            update_by: firstname + " " + lastname,
            keyword: JSON.parse(book.data[0].keyword),
          },
          check_ins: book.data.length > 0 ? true : false,
        });
      } else {
        setState({
          ...state,
          book: { ...state.book, create_by: firstname + " " + lastname, book_language: "0" },
        });
      }
    };
    fetchData();
  }, []);

  const handleClose = () => {
    props.onClose();
  };

  const filterSubCategories = (categoryId) => {
    const startId = (categoryId - 1) * 10 + 1;
    const endId = startId + 9;
    return Enum.sub_category.filter(subCat => {
      const subCatId = parseInt(subCat.id);
      return subCatId >= startId && subCatId <= endId;
    });
  };

  return (
    <div>
      <Dialog
        header={translate.headerDetail}
        visible={props.isShow}
        onHide={handleClose}
        className="w-[80vw]"
        draggable={false}
        footer={() => (
          <>
            <Button
              severity="secondary"
              outlined
              className={"h-8"}
              label={translate.cancel}
              onClick={handleClose}
            />
          </>
        )}
        pt={{
          header: { className: "text-center p-y" },
          closeButton: { className: "hidden" },
        }}
      >
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-3">
            <label>{translate.modalBookLanguage}</label>
            <div className="flex flex-cols gap-6">
              {state.enumBookLanguage?.map((language) => (
                <div className="flex align-items-center" key={language.id}>
                  <RadioButton
                    inputId={language.id}
                    name="pizza"
                    value={language.id}
                    onChange={(e) => setState({ ...state, book: { ...state.book, book_language: e.target.value } })}
                    checked={state.book?.book_language === language.id}
                    disabled
                  />
                  <label htmlFor={language.id} className="ml-2">
                    {language.name}
                  </label>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2">
            <label>{translate.modalId}</label>
            <InputText
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              value={state.book?.book_id || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, book_id: e.target.value } })}
              placeholder="กรุณาระบุเลขเรียกหนังสือ"
              disabled
            />
          </div>
          <div className="mt-2">
            <label>{translate.modalBookType}</label>
            <Dropdown
              className={"p-inputtext-sm col-12 p-0 w-full mt-1 mb-2 rounded-full"}
              value={state.book?.book_type || ""}
              options={state.enumBookType}
              onChange={(e) => setState({ ...state, book: { ...state.book, book_type: e.target.value } })}
              optionLabel={language == "th" ? "name" : "en"}
              optionValue="id"
              placeholder="กรุณาเลือกประเภทหนังสือ"
              disabled
            />
          </div>
          <div className="mt-2">
            <label>{translate.modalname}</label>
            <InputText
              value={state.book?.book_name || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, book_name: e.target.value } })}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุชื่อหนังสือ"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalTitle}</label>
            <InputText
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              value={state.book?.book_title || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, book_title: e.target.value } })}
              placeholder="กรุณาระบุหัวเรื่อง"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalCategory}</label>
            <Dropdown
              className={"p-inputtext-sm col-12 p-0 w-full mt-1 mb-2 rounded-full"}
              value={state.book?.category || ""}
              options={state.enumCategory}
              onChange={(e) => {
                const selectedCategoryId = e.target.value;
                setState({
                  ...state,
                  book: { ...state.book, category: selectedCategoryId },
                  category: selectedCategoryId,
                  sub_category: "",
                  enumSubCategory: filterSubCategories(selectedCategoryId),
                });
              }}
              optionLabel="name"
              optionValue="id"
              placeholder="กรุณาเลือกหมวดหมู่"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalSubCategory}</label>
            <Dropdown
              className={"p-inputtext-sm col-12 p-0 w-full mt-1 mb-2 rounded-full"}
              value={state.book?.sub_category || ""}
              options={filterSubCategories(state.book?.category)}
              onChange={(e) => setState({ ...state, book: { ...state.book, sub_category: e.target.value } })}
              optionLabel="name"
              optionValue="id"
              placeholder="กรุณาเลือกหมวดหมู่ย่อย"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalISBN}</label>
            <InputText
              value={state.book?.book_isbn || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, book_isbn: e.target.value } })}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุเลข ISBN"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalAuthor}</label>
            <InputText
              value={state.book?.book_author || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, book_author: e.target.value } })}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุผู้แต่ง"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalPseudonym}</label>
            <InputText
              value={state.book?.pseudonym || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, pseudonym: e.target.value } })}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุนามปากกา"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalRef}</label>
            <InputText
              value={state.book?.book_ref || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, book_ref: e.target.value } })}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุสำนักพิมพ์"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalPrintery}</label>
            <InputText
              value={state.book?.printery || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, printery: e.target.value } })}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุสถานที่พิมพ์"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalPrint}</label>
            <InputText
              value={state.book?.book_create || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, book_create: e.target.value } })}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุครั้งที่พิมพ์"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalBookStart}</label>
            <Calendar
              locale="th"
              value={state.book?.book_start ? new Date(state.book?.book_start, 0) : ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, book_start: e.target.value.getFullYear() } })}
              pt={{
                input: { root: { className: "p-inputtext-sm w-full mb-2 rounded-full" } },
              }}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุปีที่พิมพ์"
              view="year"
              dateFormat="yy"
              readOnlyInput
              maxDate={new Date()}
              disabled
            />
          </div>
          <div>
            <label>{translate.modalPage}</label>
            <InputText
              value={state.book?.book_page || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, book_page: e.target.value } })}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุจำนวนหน้า"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalPrice}</label>
            <InputText
              value={state.book?.book_price || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, book_price: e.target.value } })}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุราคา"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalAcquirement}</label>
            <InputText
              value={state.book?.acquirement || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, acquirement: e.target.value } })}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุการได้มาของหนังสือ"
              disabled
            />
          </div>
          <div>
            <label>{translate.modaldate}</label>

            <Calendar
              locale="th"
              value={state.book?.book_date ? new Date(state.book?.book_date) : ""}
              onChange={(e) => {
                const selectedDate = e.value;
                const formattedDate = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(
                  selectedDate.getDate()
                ).padStart(2, "0")}`;
                setState({
                  ...state,
                  book: {
                    ...state.book,
                    book_date: formattedDate,
                  },
                });
              }}
              pt={{
                input: { root: { className: "p-inputtext-sm w-full mb-2 rounded-full" } },
              }}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุวันที่นำเข้า"
              readOnlyInput
              disabled
            />
          </div>
          <div>
            <label>{translate.modalStartDate}</label>

            <Calendar
              locale="th"
              value={state.book?.start_date ? new Date(state.book?.start_date) : ""}
              // onChange={(e) => setState({ ...state, book: { ...state.book, start_date: e.target.value.toISOString().split('T')[0] } })}
              onChange={(e) => {
                const selectedDate = e.value;

                // Format the date as YYYY-MM-DD, adjusting for local timezone
                const formattedDate = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(
                  selectedDate.getDate()
                ).padStart(2, "0")}`;

                // Update the state with the formatted date
                setState({
                  ...state,
                  book: {
                    ...state.book,
                    start_date: formattedDate,
                  },
                });
              }}
              pt={{
                input: { root: { className: "p-inputtext-sm w-full mb-2 rounded-full" } },
              }}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              placeholder="กรุณาระบุวันที่เริ่มใช้"
              readOnlyInput
              disabled
            />
          </div>
          <div className="flex flex-col col-span-3">
            <label>{translate.modalKeyword}</label>

            <Chips
              value={Array.isArray(state.book?.keyword) ? state.book?.keyword : []}
              onChange={(e) => setState({ ...state, book: { ...state.book, keyword: e.value } })}
              pt={{
                // root: {container: { className: "p-inputtext-xs w-full mt-1 mb-2 rounded-full" }},
                container: { className: "p-inputtext-xs w-full mt-1 mb-2 rounded-2xl flex flex-wrap text-wrap" },
                input: { className: "flex flex-wrap text-wrap" },
              }}
              placeholder="กรุณาระบุคำสำคัญ"
              disabled
            />
          </div>
          <div className="flex flex-col col-span-3">
            <label>{translate.modalSynopsis}</label>
            <InputTextarea
              autoResize
              value={state.book?.synopsis || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, synopsis: e.target.value } })}
              rows={5}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-2xl"
              placeholder="กรุณาระบุเนื้อหาโดยย่อ"
              disabled
            />
          </div>
          <div>
            <label>{translate.modalTypeRef}</label>
            <Dropdown
              className={"p-inputtext-sm col-12 p-0 w-full mt-1 mb-2 rounded-full"}
              value={state.book?.type_reference || ""}
              options={state.enumTypeRef}
              onChange={(e) => setState({ ...state, book: { ...state.book, type_reference: e.target.value } })}
              optionLabel="name"
              optionValue="id"
              placeholder="กรุณาเลือกประเภทอ้างอิง"
              disabled
            />
          </div>
          <div className="flex flex-col col-span-3">
            <label>{translate.modalReference}</label>
            <InputTextarea
              autoResize
              value={state.book?.reference || ""}
              onChange={(e) => setState({ ...state, book: { ...state.book, reference: e.target.value } })}
              rows={5}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-2xl h-40"
              placeholder="กรุณาระบุอ้างอิง"
              disabled
            />
          </div>
        </div>
        <div className="p-2 flex justify-center m-auto">
          <Image
            className="p-3"
            src={state.book?.base64 || Image_null}
            alt="Image"
            preview
            width="250"
            // style={{ width: "auto", height: "20rem" }}
            pt={{
              preview: {
                style: {
                  width: "auto",
                  height: "40rem",
                },
              },
            }}
          />
        </div>
      </Dialog>
    </div>
  );
};

export default BarcodeModal;
