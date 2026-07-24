import request from './index'
import type { TestRunReq, TestRunResp, ChainRunReq, ChainRunResp, BatchRunReq, BatchRunResp } from '@/types/test'

export const testApi = {
  run(data: TestRunReq): Promise<TestRunResp> {
    return request.post('/tests/run', data)
  },

  chain(data: ChainRunReq): Promise<ChainRunResp> {
    return request.post('/tests/chain', data)
  },

  batch(data: BatchRunReq): Promise<BatchRunResp> {
    return request.post('/tests/batch', data)
  },
}
