import { JSEncrypt } from 'jsencrypt'

// RSA 公钥
const PUBLIC_KEY = `后端提供的公钥字符串`

export const generateNonce = () => {
  return Math.random().toString(36).substring(2, 12) // 10位随机字符串
}

export const getTimestamp = () => {
  return Math.floor(Date.now() / 1000) // 获取当前时间戳（秒）
}

// 加密
export const encryptData = (data: string) => {
  const encrypt = new JSEncrypt()
  encrypt.setPublicKey(PUBLIC_KEY)
  return encrypt.encrypt(data)
}

