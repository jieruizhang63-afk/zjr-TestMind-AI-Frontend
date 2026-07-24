export interface RegisterReq {
  email : string
  username : string
  password : string
  confirm_password : string
}

export interface LoginReq {
  email : string
  password : string
}

export interface TokenResp {
  access_token : string
  token_type : string
  expires_in : number
}

export interface UserInfoResp {
  id : number
  email : string
  username : string
  is_active : boolean
  has_api_key : boolean
}

export interface ApiKeyBindReq {
  api_key : string
}

export interface ApiKeyBindResp {
  message : string
  has_api_key : boolean
}

export interface ApiKeyUnbindResp {
  message : string
  has_api_key : boolean
}
