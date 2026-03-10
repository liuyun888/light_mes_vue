import request from '@/config/axios'

// 获取首页数据
export const getHomeData = () => {
  return request.get({ url: '/backend/whitelist/welcome' })
}
