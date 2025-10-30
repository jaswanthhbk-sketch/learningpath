import { Download } from 'lucide-react'

interface ExportButtonProps {
  data: any[]
  filename: string
  type: 'csv' | 'json'
  label?: string
}

export default function ExportButton({ data, filename, type, label }: ExportButtonProps) {
  const exportToCSV = () => {
    if (data.length === 0) return

    // Get headers from first object
    const headers = Object.keys(data[0])
    
    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...data.map(row =>
        headers.map(header => {
          const value = row[header]
          // Escape commas and quotes
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`
          }
          return value
        }).join(',')
      )
    ].join('\n')

    downloadFile(csvContent, `${filename}.csv`, 'text/csv')
  }

  const exportToJSON = () => {
    const jsonContent = JSON.stringify(data, null, 2)
    downloadFile(jsonContent, `${filename}.json`, 'application/json')
  }

  const downloadFile = (content: string, fileName: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  const handleExport = () => {
    if (type === 'csv') {
      exportToCSV()
    } else {
      exportToJSON()
    }
  }

  return (
    <button
      onClick={handleExport}
      disabled={data.length === 0}
      className="flex items-center px-4 py-2 bg-white border border-neutral-200 text-neutral-700 rounded-md hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-fast"
    >
      <Download className="w-4 h-4 mr-2" />
      {label || `Export ${type.toUpperCase()}`}
    </button>
  )
}

// Utility function for formatting task data for export
export function prepareTasksForExport(tasks: any[]) {
  return tasks.map(task => ({
    Title: task.title,
    Description: task.description || '',
    Status: task.status,
    Priority: task.priority,
    'Due Date': new Date(task.due_date).toLocaleDateString(),
    'Has Learning': task.has_learning ? 'Yes' : 'No',
    'Created At': new Date(task.created_at).toLocaleString(),
    'Completed At': task.completed_at ? new Date(task.completed_at).toLocaleString() : 'Not completed'
  }))
}

// Utility function for formatting learning entries for export
export function prepareLearningForExport(entries: any[]) {
  return entries.map(entry => ({
    'Reflection': entry.reflection_text,
    'Skills Learned': entry.skills_learned?.join(', ') || '',
    'Tags': entry.tags?.join(', ') || '',
    'Created At': new Date(entry.created_at).toLocaleString()
  }))
}
