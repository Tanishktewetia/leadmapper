'use client'

import { useState, useRef, useMemo } from 'react'
import * as XLSX from 'xlsx'

interface DataRow {
  [key: string]: string | number | null
}

export default function Home() {
  const [data, setData] = useState<DataRow[]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [fileName, setFileName] = useState<string>('')
  const [messages, setMessages] = useState<{ [key: number]: string }>({})
  const [startIndex, setStartIndex] = useState<number>(2)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setFileName(file.name)

    const reader = new FileReader()
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result
        const wb = XLSX.read(bstr, { type: 'binary' })
        const wsname = wb.SheetNames[0]
        const ws = wb.Sheets[wsname]
        const jsonData = XLSX.utils.sheet_to_json<DataRow>(ws, { 
          defval: null,
          raw: false 
        })

        if (jsonData.length > 0) {
          const cols = Object.keys(jsonData[0])
          setHeaders(cols)
          setData(jsonData)
          
          // Initialize empty messages for all rows
          setMessages({})
        }
      } catch (error) {
        console.error('Error reading file:', error)
        alert('Error reading file. Please make sure it\'s a valid Excel file.')
      }
    }
    reader.readAsBinaryString(file)
  }

  const detectPhoneColumn = (): string | null => {
    const phonePatterns = ['phone', 'mobile', 'contact', 'number', 'tel', 'cell', 'whatsapp']
    const foundColumn = headers.find(header => 
      phonePatterns.some(pattern => header.toLowerCase().includes(pattern))
    )
    return foundColumn || null
  }

  const formatPhoneNumber = (phone: string | number | null): string => {
    if (!phone) return ''
    const phoneStr = String(phone).replace(/\D/g, '')
    
    // If number doesn't start with country code, assume India (+91)
    if (phoneStr.length === 10) {
      return `91${phoneStr}`
    }
    return phoneStr
  }

  const handleWhatsApp = (rowIndex: number) => {
    const phoneColumn = detectPhoneColumn()
    if (!phoneColumn) {
      alert('No phone number column detected!')
      return
    }

    const phone = data[rowIndex][phoneColumn]
    const formattedPhone = formatPhoneNumber(phone)
    
    if (!formattedPhone) {
      alert('Invalid phone number!')
      return
    }

    const message = messages[rowIndex] || 'Hello!'
    const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  const handleCall = (rowIndex: number) => {
    const phoneColumn = detectPhoneColumn()
    if (!phoneColumn) {
      alert('No phone number column detected!')
      return
    }

    const phone = data[rowIndex][phoneColumn]
    if (!phone) {
      alert('Invalid phone number!')
      return
    }

    const phoneStr = String(phone).replace(/\D/g, '')
    window.location.href = `tel:${phoneStr}`
  }

  const updateMessage = (rowIndex: number, message: string) => {
    setMessages(prev => ({
      ...prev,
      [rowIndex]: message
    }))
  }

  const downloadCSV = () => {
    if (data.length === 0) return

    const ws = XLSX.utils.json_to_sheet(data)
    const csv = XLSX.utils.sheet_to_csv(ws)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', fileName.replace(/\.[^/.]+$/, '') + '.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const resetData = () => {
    setData([])
    setHeaders([])
    setFileName('')
    setMessages({})
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const phoneColumn = detectPhoneColumn()

  // Memoize expensive operations
  const tableData = useMemo(() => data, [data])
  const tableHeaders = useMemo(() => headers, [headers])

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      {/* Header/Navbar */}
      <nav className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-xl font-bold text-white">Lead Mapper</h1>
              <p className="text-xs text-blue-300">Excel to CSV Converter</p>
            </div>
            <div className="flex items-center gap-4">
              {data.length > 0 && (
                <span className="text-white text-sm bg-blue-600 px-4 py-2 rounded-lg font-medium">
                  {data.length} Leads
                </span>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Landing Section - Show when no data */}
      {data.length === 0 && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 sm:mb-6 leading-tight px-2">
              Transform Your Leads Into
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                Conversations
              </span>
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-300 mb-6 sm:mb-8 max-w-3xl mx-auto px-4">
              Upload Excel files, convert to CSV, and connect with your leads via WhatsApp and calls - all in one place. Fast, secure, and 100% client-side.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 mb-12 sm:mb-16 px-2">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 sm:p-8 border border-white/20 hover:bg-white/15 transition-all">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-blue-500/30 rounded-xl flex items-center justify-center mb-4">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Upload & Convert</h3>
              <p className="text-sm sm:text-base text-gray-300">
                Instantly convert Excel files to CSV format with automatic data parsing
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 sm:p-8 border border-white/20 hover:bg-white/15 transition-all">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-green-500/30 rounded-xl flex items-center justify-center mb-4">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-green-300" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2">WhatsApp Ready</h3>
              <p className="text-sm sm:text-base text-gray-300">
                Send personalized messages directly to WhatsApp with pre-filled text
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 sm:p-8 border border-white/20 hover:bg-white/15 transition-all sm:col-span-2 md:col-span-1">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-purple-500/30 rounded-xl flex items-center justify-center mb-4">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2">100% Secure</h3>
              <p className="text-sm sm:text-base text-gray-300">
                All processing happens in your browser. Your data never leaves your device
              </p>
            </div>
          </div>

          {/* Upload Card */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl sm:rounded-3xl p-8 sm:p-12 border-2 border-white/20 shadow-2xl mx-2">
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center justify-center cursor-pointer group"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-blue-500/20 rounded-full flex items-center justify-center mb-6 group-hover:bg-blue-500/30 transition-all group-hover:scale-110">
                <svg
                  className="w-10 h-10 sm:w-12 sm:h-12 text-blue-300"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 group-hover:text-blue-300 transition-colors text-center">
                {fileName || 'Upload Your Excel File'}
              </h3>
              <p className="text-sm sm:text-base text-gray-300 mb-4 text-center">
                Supports .xlsx, .xls, .csv files
              </p>
              <div className="px-6 sm:px-8 py-2.5 sm:py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full font-semibold group-hover:shadow-lg group-hover:shadow-blue-500/50 transition-all text-sm sm:text-base">
                Choose File
              </div>
              <input
                id="file-upload"
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
              />
            </label>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-8 mt-12 sm:mt-16 text-gray-400 px-4">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-xs sm:text-sm">No Server Upload</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-xs sm:text-sm">Privacy First</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-xs sm:text-sm">Instant Processing</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-xs sm:text-sm">Free Forever</span>
            </div>
          </div>
        </div>
      )}

      {/* Action Bar - Show when data is loaded */}
      {data.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="bg-white/10 backdrop-blur-lg rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/20">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 text-white w-full lg:w-auto">
                <div className="bg-blue-500/30 px-3 sm:px-4 py-2 rounded-lg border border-blue-400/50 w-full sm:w-auto">
                  <span className="text-xs sm:text-sm font-semibold truncate block">{fileName}</span>
                </div>
                <div className="text-xs sm:text-sm">
                  <strong>{data.length}</strong> rows × <strong>{headers.length}</strong> columns
                  {phoneColumn && (
                    <span className="ml-2 sm:ml-3 text-blue-300">
                      📞 {phoneColumn}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 bg-slate-800/50 px-3 py-2 rounded-lg border border-slate-600">
                  <label htmlFor="startIndex" className="text-xs sm:text-sm font-medium whitespace-nowrap">
                    Start from:
                  </label>
                  <input
                    id="startIndex"
                    type="number"
                    min="1"
                    value={startIndex}
                    onChange={(e) => setStartIndex(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 px-2 py-1 text-xs sm:text-sm text-gray-900 bg-white border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full lg:w-auto">
                <button
                  onClick={downloadCSV}
                  className="px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:shadow-lg hover:shadow-green-500/50 font-semibold flex items-center justify-center gap-2 transition-all hover:scale-105 text-sm sm:text-base"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  <span className="hidden sm:inline">Download CSV</span>
                  <span className="sm:hidden">Download</span>
                </button>
                <button
                  onClick={resetData}
                  className="px-4 sm:px-6 py-2.5 sm:py-3 bg-white/10 text-white border border-white/30 rounded-xl hover:bg-white/20 font-semibold flex items-center justify-center gap-2 transition-all text-sm sm:text-base"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span className="hidden sm:inline">New Upload</span>
                  <span className="sm:hidden">New</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table Section */}
      {data.length > 0 && (
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 pb-8">
          <div className="bg-white/95 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead className="bg-gradient-to-r from-slate-800 via-blue-900 to-slate-800 text-white">
                  <tr>
                    <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider">
                      #
                    </th>
                    {phoneColumn && (
                      <th className="px-2 sm:px-4 py-3 sm:py-4 text-center text-xs font-bold uppercase tracking-wider min-w-[160px] sm:min-w-[200px]">
                        ⚡ Actions
                      </th>
                    )}
                    {phoneColumn && (
                      <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                        {phoneColumn}
                      </th>
                    )}
                    {tableHeaders.filter(header => header !== phoneColumn).map((header) => (
                      <th
                        key={header}
                        className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider whitespace-nowrap"
                      >
                        {header}
                      </th>
                    ))}
                    {phoneColumn && (
                      <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider min-w-[200px] sm:min-w-[250px]">
                        💬 Message
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {tableData.map((row, rowIndex) => (
                    <tr
                      key={rowIndex}
                      className="hover:bg-blue-50/50 transition-all group"
                    >
                      <td className="px-2 sm:px-4 py-3 sm:py-4 text-xs sm:text-sm font-bold text-blue-600">
                        {rowIndex + startIndex}
                      </td>
                      {phoneColumn && (
                        <td className="px-2 sm:px-4 py-3 sm:py-4">
                          <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                            <button
                              onClick={() => handleWhatsApp(rowIndex)}
                              className="w-full sm:w-auto px-3 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg sm:rounded-xl hover:from-green-600 hover:to-green-700 shadow-md hover:shadow-lg hover:shadow-green-500/50 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all hover:scale-105"
                              title="Send WhatsApp"
                            >
                              <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                              </svg>
                              WhatsApp
                            </button>
                            <button
                              onClick={() => handleCall(rowIndex)}
                              className="w-full sm:w-auto px-3 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg sm:rounded-xl hover:from-blue-600 hover:to-blue-700 shadow-md hover:shadow-lg hover:shadow-blue-500/50 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all hover:scale-105"
                              title="Make Call"
                            >
                              <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              Call
                            </button>
                          </div>
                        </td>
                      )}
                      {phoneColumn && (
                        <td className="px-2 sm:px-4 py-3 sm:py-4 text-xs sm:text-sm text-gray-800 whitespace-nowrap">
                          {row[phoneColumn] !== null && row[phoneColumn] !== '' && row[phoneColumn] !== undefined
                            ? String(row[phoneColumn])
                            : <span className="text-gray-400 italic font-medium">N/A</span>}
                        </td>
                      )}
                      {tableHeaders.filter(header => header !== phoneColumn).map((header) => (
                        <td
                          key={header}
                          className="px-2 sm:px-4 py-3 sm:py-4 text-xs sm:text-sm text-gray-800 whitespace-nowrap"
                        >
                          {row[header] !== null && row[header] !== '' && row[header] !== undefined
                            ? String(row[header])
                            : <span className="text-gray-400 italic font-medium">N/A</span>}
                        </td>
                      ))}
                      {phoneColumn && (
                        <td className="px-2 sm:px-4 py-3 sm:py-4">
                          <textarea
                            value={messages[rowIndex] || ''}
                            onChange={(e) => updateMessage(rowIndex, e.target.value)}
                            placeholder="Type your message..."
                            className="w-full min-w-[180px] sm:min-w-[230px] px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all bg-white shadow-sm placeholder:text-gray-400"
                            rows={2}
                          />
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 mt-12 sm:mt-16">
        <div className="border-t border-white/20 pt-6 sm:pt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
            <div className="text-center sm:text-left">
              <p className="text-white font-semibold text-base sm:text-lg">Lead Mapper</p>
              <p className="text-gray-400 text-xs sm:text-sm">Built with ❤️ for growth</p>
            </div>
            <div className="text-center sm:text-right">
              <p className="text-xs sm:text-sm text-gray-300 flex items-center justify-center sm:justify-end gap-2 flex-wrap">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                <span>100% secure - All processing happens in your browser</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Your data never leaves your device
              </p>
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}