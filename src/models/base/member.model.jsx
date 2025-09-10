import { BaseFetch } from "../main-model"
export default class MemberModel extends BaseFetch {
  getMemberBy = (data) =>
    this.authFetch({
      url: "member/getMemberBy",
      method: "POST",
      body: JSON.stringify(data),
    })
  getMemberById = (data) =>
    this.authFetch({
      url: "member/getMemberById",
      method: "POST",
      body: JSON.stringify(data),
    })
  updateMemberById = (data) =>
    this.authFetch({
      url: "member/updateMemberById",
      method: "POST",
      body: JSON.stringify(data),
    })
  insertMember = (data) =>
    this.authFetch({
      url: "member/insertMember",
      method: "POST",
      body: JSON.stringify(data),
    })
  deleteMemberById = (data) =>
    this.authFetch({
      url: "member/deleteMemberById",
      method: "POST",
      body: JSON.stringify(data),
    })
}
