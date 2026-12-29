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

    const parent = DriveApp.getFolderById(parentId);
    const reference = "[" + id + "] ";
    const matching = parent.searchFolders("title contains '" + reference + "' and trashed = false");
    const date = Utilities.formatDate(new Date(), "America/Chicago", "yyyy-MM-dd");
    const folder = matching.hasNext() ? matching.next() : parent.createFolder(
      reference + date + " - " + safeTitle(details.name) + " - " +
      safeTitle(details.propertyAddress || details.lake)
    );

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
