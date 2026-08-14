chrome.runtime.onMessage.addListener(
  (message, sender, sendResponse) => {
    if (message.type === "GET_DEVICE_ID") {
      chrome.runtime.sendNativeMessage(
        "com.dbas.device",
        {
          type: "GET_DEVICE_ID",
        },
        (response) => {
          if (chrome.runtime.lastError) {
            console.error(
              "Native messaging error:",
              chrome.runtime.lastError.message
            );

            sendResponse({
              success: false,
              error: chrome.runtime.lastError.message,
            });

            return;
          }

          console.log(
            "Native host response:",
            response
          );

          sendResponse(response);
        }
      );

      return true;
    }
  }
);