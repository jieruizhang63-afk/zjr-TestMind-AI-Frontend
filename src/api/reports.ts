import request from './index'
import type { TestReportResp, ReportListParams, ReportExportParams } from '@/types/report'

export const reportApi = {
  getList(params: ReportListParams): Promise<TestReportResp[]> {
    return request.get('/reports', { params })
  },

  getById(id: number): Promise<TestReportResp> {
    return request.get(`/reports/${id}`)
  },

  exportData(params: ReportExportParams): Promise<TestReportResp[]> {
    return request.get('/reports/export', { params })
  },
}
