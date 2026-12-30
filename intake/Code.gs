/* <!-- Code by Twin Lakes Web Co. --> */

function doPost(event) {
  const reply = (ok) => ContentService.createTextOutput(JSON.stringify({ ok }))
    .setMimeType(ContentService.MimeType.JSON);

  let lock;
  try {
    const properties = PropertiesService.getScriptProperties();
    const secret = properties.getProperty("CONSULTATION_SECRET");
    const parentId = properties.getProperty("CONSULTATION_FOLDER_ID");
    const recipient = properties.getProperty("CONSULTATION_RECIPIENT");
    const { id, details, photos, secret: suppliedSecret } = JSON.parse(event.postData.contents);
    if (!secret || !parentId || !recipient || suppliedSecret !== secret ||
        typeof id !== "string" || !/^[a-f0-9-]{36}$/.test(id) ||
        !details || !Array.isArray(photos) || photos.length > 5) {
      return reply(false);
    }

    lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) return reply(false);

    const date = Utilities.formatDate(new Date(), "America/Chicago", "yyyy-MM-dd");
    const name = date + " - " + safeTitle(details.name) + " - " +
      safeTitle(details.propertyAddress || details.lake);
    const folder = getConsultationFolder(parentId, id, name);

    photos.forEach((photo, index) => {
      const name = (index + 1) + " - " + safeTitle(photo.name);
      if (!folder.getFilesByName(name).hasNext()) {
        const blob = Utilities.newBlob(Utilities.base64Decode(photo.data), photo.type, name);
        folder.createFile(blob);
      }
    });

    if (!folder.getFilesByName("Consultation details.txt").hasNext()) {
      folder.createFile("Consultation details.txt", [
        "Request reference: " + id,
        "Received: " + date,
        "Name: " + details.name,
        "Lake: " + details.lake,
        "Preferred reply: " + details.preferredReply,
        "Phone: " + details.phone,
        "Email: " + details.email,
        "Property address: " + details.propertyAddress,
        "Services: " + details.needs.join(", "),
        "Frequency: " + details.frequency,
        "Timing: " + details.timing,
        "How they heard about us: " + details.heardAbout,
        "Photos: " + photos.length,
        "",
        "Message",
        details.message,
      ].join("\n"), MimeType.PLAIN_TEXT);
    }

    if (folder.getDescription() !== "Website consultation notification sent") {
      MailApp.sendEmail(recipient, "New website consultation", [
        "A new lake house consultation is ready to review.",
        folder.getUrl(),
      ].join("\n\n"));
      folder.setDescription("Website consultation notification sent");
    }
    return reply(true);
  } catch {
    return reply(false);
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

function safeTitle(value) {
  return value.replace(/[\x00-\x1f\x7f/\\]/g, "-").trim().slice(0, 150);
}

function getConsultationFolder(parentId, id, name) {
  const cache = CacheService.getScriptCache();
  const key = "consultation-folder:" + id;
  const cached = cache.get(key);
  if (cached) return DriveApp.getFolderById(cached);

  const matches = Drive.Files.list({
    q: consultationFoldersQuery(parentId) +
      " and appProperties has { key='consultationId' and value='" + id + "' }",
    fields: "files(id)",
    pageSize: 1,
  }).files || [];
  let folderId = matches[0]?.id;

  if (!folderId) {
    const legacy = DriveApp.getFolderById(parentId)
      .searchFolders("title contains '[" + id + "] ' and trashed = false");
    if (legacy.hasNext()) {
      const folder = legacy.next();
      folderId = folder.getId();
      renameLegacyConsultation(folderId, folder.getName(), id);
    } else {
      folderId = Drive.Files.create({
        name,
        mimeType: "application/vnd.google-apps.folder",
        parents: [parentId],
        appProperties: { consultationId: id },
      }, null, { fields: "id" }).id;
    }
  }
  cache.put(key, folderId, 600);
  return DriveApp.getFolderById(folderId);
}

function consultationFoldersQuery(parentId) {
  return "'" + parentId + "' in parents and trashed = false" +
    " and mimeType = 'application/vnd.google-apps.folder'";
}

function renameLegacyConsultation(folderId, title, id) {
  Drive.Files.update({
    name: title.slice(id.length + 3),
    appProperties: { consultationId: id },
  }, folderId, null, { fields: "id" });
}

// Run from the editor after upgrading an existing deployment.
function renameLegacyConsultationFolders() {
  const parentId = PropertiesService.getScriptProperties().getProperty("CONSULTATION_FOLDER_ID");
  if (!parentId) throw new Error("Missing consultation folder");
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const folders = DriveApp.getFolderById(parentId).getFolders();
    while (folders.hasNext()) {
      const folder = folders.next();
      const title = folder.getName();
      const prefix = title.match(/^\[([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})\] /);
      if (prefix) renameLegacyConsultation(folder.getId(), title, prefix[1]);
    }
  } finally {
    lock.releaseLock();
  }
}
