// The browser build continues to use ordinary blob URLs and download links.
if (window.AssemblerFiles) {
  let exporting = false
  async function sendBlob(url, name) {
    if (exporting) return toast('A file is already being prepared.')
    exporting = true
    try {
      const data = await (await fetch(url)).blob()
      const type = data.type.split(';')[0]
      if (!AssemblerFiles.begin(name, type)) throw Error('Unavailable')
      // Keep calls small even when the download is the entire rulebook.
      for (let start = 0; start < data.size; start += 192 * 1024) {
        const chunk = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result.split(',')[1])
          reader.onerror = reject
          reader.readAsDataURL(data.slice(start, start + 192 * 1024))
        })
        if (!AssemblerFiles.append(chunk)) throw Error('Write failed')
      }
      AssemblerFiles.finish()
    } catch {
      AssemblerFiles.cancel()
      toast('Could not prepare the file. Please try again.')
    } finally {
      exporting = false
    }
  }
  window.saveOnDevice = sendBlob
  window.handleAndroidBack = () => {
    const dialog = topDlg()
    if (dialog) dialog.close()
    else if ($('#side').classList.contains('open')) $('#side').classList.remove('open')
    else if (window.scrollY > 0) window.scrollTo(0, 0)
    else return false
    return true
  }
}

catalog();side()
