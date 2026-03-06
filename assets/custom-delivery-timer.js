



// // version 4

// (function() {

//   // Dispatch days: Sunday (0) to Friday (5), skip Saturday (6)
//   function isDispatchDay(date) {
//     const day = date.getDay();
//     return day !== 6; // Skip Saturday only
//   }

//   // Delivery days: Sunday (0) to Saturday (6)
//   // But delivery skips Sunday only if order placed after Friday cutoff and deliveryDays=1
//   // We will handle this conditionally in delivery day calculation
//   function isDeliveryDay(date, skipSunday) {
//     if (skipSunday) {
//       return date.getDay() !== 0; // skip Sunday
//     } else {
//       return true; // delivery allowed any day
//     }
//   }

//   // Add delivery days with conditionally skipping Sunday if required
//   // skipSunday param is true only if order placed Friday after cutoff and deliveryDays = 1
//   function addDeliveryDays(date, days, skipSunday) {
//     let result = new Date(date);
//     while (days > 0) {
//       result.setDate(result.getDate() + 1);
//       if (isDeliveryDay(result, skipSunday)) {
//         days--;
//       }
//     }
//     return result;
//   }

//   // Get next dispatch cutoff datetime based on now and cutoff time
//   // Dispatch allowed Sunday to Friday (no dispatch Saturday)
//   function getNextDispatchDate(now, cutoffTimeStr) {
//     const [cutoffHour, cutoffMinute] = cutoffTimeStr.split(":").map(Number);

//     let cutoffToday = new Date(
//       now.getFullYear(),
//       now.getMonth(),
//       now.getDate(),
//       cutoffHour,
//       cutoffMinute,
//       0,
//       0
//     );

//     // If today is a dispatch day and now before cutoff, dispatch is today
//     if (isDispatchDay(now) && now < cutoffToday) {
//       return cutoffToday;
//     }

//     // Find next dispatch day skipping Saturday only
//     let nextDate = new Date(cutoffToday.getTime() + 24 * 3600 * 1000);
//     while (!isDispatchDay(nextDate)) {
//       nextDate.setDate(nextDate.getDate() + 1);
//     }
//     // Set cutoff time on next dispatch day
//     nextDate.setHours(cutoffHour, cutoffMinute, 0, 0);

//     return nextDate;
//   }

//   // Format countdown string like "1 day 23 hr 59 min"
//   function formatFullCountdown(diffMs) {
//     if (diffMs <= 0) return "Order now";

//     let totalSeconds = Math.floor(diffMs / 1000);

//     const days = Math.floor(totalSeconds / (3600 * 24));
//     totalSeconds %= (3600 * 24);
//     const hours = Math.floor(totalSeconds / 3600);
//     totalSeconds %= 3600;
//     const minutes = Math.floor(totalSeconds / 60);

//     const parts = [];
//     if (days > 0) parts.push(days + (days === 1 ? " day" : " days"));
//     if (hours > 0) parts.push(hours + (hours === 1 ? " hr" : " hrs"));
//     if (minutes > 0) parts.push(minutes + (minutes === 1 ? " min" : " mins"));

//     return parts.join(" ");
//   }

//   // Format delivery date smartly relative to now
//   function formatSmartDeliveryDate(now, deliveryDate) {
//     const midnightNow = new Date(now.getFullYear(), now.getMonth(), now.getDate());
//     const midnightDelivery = new Date(deliveryDate.getFullYear(), deliveryDate.getMonth(), deliveryDate.getDate());

//     const diffDays = Math.round((midnightDelivery - midnightNow) / (1000 * 60 * 60 * 24));

//     if (diffDays === 0) return "today";
//     if (diffDays === 1) return "tomorrow";

//     return deliveryDate.toLocaleDateString(undefined, {
//       weekday: "long",
//       day: "numeric",
//       month: "long"
//     });
//   }

//   // Main update function
//   function updateDeliveryTimer() {
//     const el = document.getElementById("custom-delivery-timer");
//     if (!el) return;

//     const cutoffTimeStr = el.dataset.cutoffTime || "17:00";  // default 5 PM cutoff
//     const deliveryDays = parseInt(el.dataset.deliveryDays, 10) || 1;
//     const highlightMsg = el.dataset.highlightMessage || "";
//     const priceMsg = el.dataset.priceClaimMessage || "";

//     const now = new Date();

//     // Get next dispatch cutoff datetime (Sunday-Friday dispatch)
//     const nextDispatch = getNextDispatchDate(now, cutoffTimeStr);

//     // Time diff until next dispatch cutoff
//     const diffMs = nextDispatch - now;

//     // Format countdown
//     const countdownStr = formatFullCountdown(diffMs);

//     // Determine if Sunday should be skipped for delivery:
//     // Condition: order placed after Friday cutoff, deliveryDays == 1
//     // We detect this by checking if now is Friday after cutoff time
//     const cutoffToday = new Date(
//       now.getFullYear(),
//       now.getMonth(),
//       now.getDate(),
//       parseInt(cutoffTimeStr.split(":")[0]),
//       parseInt(cutoffTimeStr.split(":")[1]),
//       0,
//       0
//     );

//     const isFridayAfterCutoff = (now.getDay() === 5 && now >= cutoffToday);

//     // This flag decides if Sunday is skipped
//     const skipSunday = isFridayAfterCutoff && deliveryDays === 1;

//     // Calculate delivery date with conditional Sunday skip
//     const deliveryDate = addDeliveryDays(nextDispatch, deliveryDays, skipSunday);

//     // Format delivery date string
//     const smartDeliveryDateStr = formatSmartDeliveryDate(now, deliveryDate);

//     // Compose display
//     const displayText =
//       countdownStr === "Order now"
//         ? `<strong>${countdownStr}</strong> for delivery by <span class="countdown-text">${smartDeliveryDateStr}</span>.`
//         : `Order within the next <span class="countdown-text">${countdownStr}</span> for delivery by <span class="countdown-text">${smartDeliveryDateStr}</span>.`;

//     el.innerHTML = `
//       <div class="delivery-timer-msg">
//         <strong>${highlightMsg}</strong>
//         <span class="delivery-price-msg">${priceMsg}</span>
//       </div>
//       <div id="delivery_timer_wrapper1">
//         ${displayText}
//       </div>
//     `;
//   }

//   function formatDeliveryDateShort(date) {
//   return date.toLocaleDateString(undefined, {
//     weekday: "short",
//     day: "numeric",
//     month: "short"
//   });
// }


// // Format delivery date smartly relative to now
//   function formatSmartDeliveryDateShort(now, deliveryDate) {
//     const midnightNow = new Date(now.getFullYear(), now.getMonth(), now.getDate());
//     const midnightDelivery = new Date(deliveryDate.getFullYear(), deliveryDate.getMonth(), deliveryDate.getDate());

//     const diffDays = Math.round((midnightDelivery - midnightNow) / (1000 * 60 * 60 * 24));

//     if (diffDays === 0) return "Today";
//     if (diffDays === 1) return "Tomorrow";

//     return deliveryDate.toLocaleDateString(undefined, {
//       weekday: "short",
//       day: "numeric",
//       month: "short"
//     });
//   }

//   function updateStockDeliveryTexts() {
//   const stockEls = document.getElementsByClassName("stock-delivery-timer-texts");
//   if (!stockEls.length) return;

//   const now = new Date();

//   for (let i = 0; i < stockEls.length; i++) {
//     const el = stockEls[i];
//     const deliveryDays = parseInt(el.dataset.deliveryDays, 10) || 1;
//     const cutoffTimeStr = el.dataset.cutoffTime || "17:00";

//     // Get the next dispatch date
//     const nextDispatch = getNextDispatchDate(now, cutoffTimeStr);

//     // Calculate today's cutoff datetime
//     const cutoffToday = new Date(
//       now.getFullYear(),
//       now.getMonth(),
//       now.getDate(),
//       parseInt(cutoffTimeStr.split(":")[0]),
//       parseInt(cutoffTimeStr.split(":")[1]),
//       0,
//       0
//     );

//     // Determine if now is Friday after cutoff
//     const isFridayAfterCutoff = (now.getDay() === 5 && now >= cutoffToday);

//     // Determine if Sunday should be skipped for delivery
//     const skipSunday = isFridayAfterCutoff && deliveryDays === 1;

//     // Calculate the final delivery date with Sunday skip flag
//     const finalDeliveryDate = addDeliveryDays(nextDispatch, deliveryDays, skipSunday);

//     // Format the delivery date string nicely (short weekday, day, month)
    
//      const smartDeliveryDateStrpplp = formatSmartDeliveryDateShort(now, finalDeliveryDate);

//     const deliveryDateStr = formatDeliveryDateShort(finalDeliveryDate);
    
   
//     const deliveryDateStrstruct = deliveryDateStr.replace(
//   ',',
//   ' <span class="mobile-date-text Date">,'
// ) + '</span>';

//     el.innerHTML = `
//       <span class="stock-available-text">In Stock</span>
//       <span> for Delivery By </span>
//       <span class="Date">${smartDeliveryDateStrpplp}</span>
//     `;
//   }
// }



  
//   // Run on page load, then every second
//   document.addEventListener("DOMContentLoaded", () => {
//     updateStockDeliveryTexts();
//     updateDeliveryTimer();
//     setInterval(updateDeliveryTimer, 1000);
//   });

// })();





document.addEventListener('DOMContentLoaded', function () {
  // === Config: tags map to calendar-day offsets ===
  const deliveryDaysMap = { oneday: 1, twodays: 2, tendays: 10 };
  const NON_DISPATCH_DAYS = new Set([6]); // 6 = Saturday

  // === Utils ===
  function parseCutoffHM(str, defH = 15, defM = 0) {
    if (!str) return [defH, defM];
    const m = String(str).trim().match(/^(\d{1,2})(?::(\d{2}))?$/);
    return m ? [Number(m[1]), Number(m[2] || 0)] : [defH, defM];
  }

  function clampToMinute(ts = Date.now()) {
    return new Date(Math.floor(ts / 60000) * 60000);
  }

  function nextDispatchStart(fromDate) {
    const d = new Date(fromDate);
    while (NON_DISPATCH_DAYS.has(d.getDay())) d.setDate(d.getDate() + 1);
    return d;
  }

  function addCalendarDays(fromDate, days) {
    const d = new Date(fromDate);
    d.setDate(d.getDate() + days);
    return d;
  }

  function computeDispatchAndDelivery(now, cutoffStr, baseOffsetDays) {
    const [cutH, cutM] = parseCutoffHM(cutoffStr || '15:00');

    const todayCutoff = new Date(now);
    todayCutoff.setHours(cutH, cutM, 0, 0);

    const pastCutoff = now >= todayCutoff;

    // If past cutoff, dispatch candidate = tomorrow, else today
    const candidate = new Date(now);
    if (pastCutoff) candidate.setDate(candidate.getDate() + 1);

    // Move candidate to next allowed dispatch day (skip Saturday only)
    const dispatchDate = nextDispatchStart(candidate);

    // Delivery = dispatch + offset in calendar days
    const deliveryDate = addCalendarDays(dispatchDate, baseOffsetDays);

    // Countdown to next cutoff (pure UX)
    const nextCutoff = new Date(todayCutoff);
    if (pastCutoff) nextCutoff.setDate(nextCutoff.getDate() + 1);
    const diffMs = nextCutoff - now;
    const cutoffHrs  = Math.floor(diffMs / 36e5);
    const cutoffMins = Math.floor((diffMs % 36e5) / 6e4);

    return { dispatchDate, deliveryDate, cutoffHrs, cutoffMins };
  }

  // Snapshot time once
  const scriptNow = clampToMinute();

  // === Single timer (countdown) ===
  const timerDiv = document.getElementById('custom-delivery-timer');
  if (timerDiv) {

  const tagToHighlight = {
  oneday:  'Free next day Delivery',
  twodays: 'Free two day Delivery',
  tendays: 'Free ten day Delivery',
  
};
    const deliveryTag   = timerDiv.dataset.deliveryTag?.toLowerCase() ?? 'oneday';
    const cutoffStr     = timerDiv.dataset.cutoffTime || '17:00';

// const deliveryTag = (timerDiv.dataset.deliveryTag || 'oneday').toLowerCase();
const highlightMsg =
  timerDiv.dataset.highlightMessage?.replace(/next day|two day|ten day/i, '')?.trim() ||
  '';

let finalMsg = 'Free next day Delivery';
if (deliveryTag === 'twodays') finalMsg = 'Free two day Delivery';
else if (deliveryTag === 'tendays') finalMsg = 'Free ten day Delivery';

// prefer dataset message but correct the day part
if (highlightMsg) {
  finalMsg = `Free ${deliveryTag === 'twodays' ? 'two' : deliveryTag === 'tendays' ? 'ten' : 'next'} day Delivery`;
}

// console.log(finalMsg);

    // const highlightMsg  = timerDiv.dataset.highlightMessage || '';
    
    const priceMsg      = timerDiv.dataset.priceClaimMessage || '';
    const baseOffset    = deliveryDaysMap[deliveryTag] ?? 1;

    const { deliveryDate, cutoffHrs, cutoffMins } =
      computeDispatchAndDelivery(scriptNow, cutoffStr, baseOffset);

    // const deliveryDay = deliveryDate.toLocaleDateString('en-GB', {
    //   weekday: 'long', day: 'numeric', month: 'short'
    // });

const today = new Date(scriptNow);
today.setHours(0, 0, 0, 0);

const deliveryMidnight = new Date(deliveryDate);
deliveryMidnight.setHours(0, 0, 0, 0);

const diffDays = (deliveryMidnight - today) / 86400000;

let deliveryDay;
if (diffDays === 1) {
  deliveryDay = 'tomorrow';
} else {
  deliveryDay = deliveryDate.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short'
  });
}




    timerDiv.innerHTML = `
      <div class="delivery-timer-msg">
        <strong>${finalMsg}</strong>
        <span class="delivery-price-msg">${priceMsg}</span>
      </div>
      <div id="delivery_timer_wrapper1">
        Order within the next
        <span class="countdown-text">
          ${cutoffHrs} Hr${cutoffHrs !== 1 ? 's' : ''} ${cutoffMins} Min${cutoffMins !== 1 ? 's' : ''}
        </span>
        for delivery by <span class="countdown-text">${deliveryDay}</span>.
      </div>
    `;
  }

  // === List variant (no countdown) ===
  // const deliveryElements = document.querySelectorAll('.stock-delivery-timer-texts');
  // if (deliveryElements && deliveryElements.length) {
  //   deliveryElements.forEach(el => {
  //     const deliveryTag = el.dataset.deliveryTag?.toLowerCase() ?? 'oneday';
  //     const cutoffStr   = el.dataset.cutoffTime || '17:00';
  //     const baseOffset  = deliveryDaysMap[deliveryTag] ?? 1;

  //     const { deliveryDate } =
  //       computeDispatchAndDelivery(scriptNow, cutoffStr, baseOffset);

  //     const deliveryDayStr = deliveryDate.toLocaleDateString('en-GB', {
  //       weekday: 'short', day: 'numeric', month: 'short'
  //     });

  //     const deliveryDateStrstruct = deliveryDayStr.replace(
  //       ',', ' <span class="mobile-text Date">,'
  //     ) + '</span>';

  //     el.innerHTML = `
  //       <span class="stock-available-text">In Stock</span>
  //       <span> for Delivery By </span>
  //       <span class="Date">${deliveryDateStrstruct} </span>
  //     `;
  //   });
  // }

  // === List variant (no countdown) ===
const deliveryElements = document.querySelectorAll('.stock-delivery-timer-texts');

if (deliveryElements && deliveryElements.length) {
  deliveryElements.forEach(el => {
    const deliveryTag = el.dataset.deliveryTag?.toLowerCase() ?? 'oneday';
    const cutoffStr   = el.dataset.cutoffTime || '17:00';
    const baseOffset  = deliveryDaysMap[deliveryTag] ?? 1;

    const { deliveryDate } =
      computeDispatchAndDelivery(scriptNow, cutoffStr, baseOffset);

    // Calculate difference in days (rounded down)
    // Safe comparison (no mutation)
const today = new Date(scriptNow);
today.setHours(0, 0, 0, 0);

const deliveryMidnight = new Date(deliveryDate);
deliveryMidnight.setHours(0, 0, 0, 0);

const diffDays = (deliveryMidnight - today) / 86400000;


    let deliveryDisplay;

    if (diffDays === 1) {
      // If delivery is tomorrow
      deliveryDisplay = `Tomorrow`;
    } else {
      // Normal date formatting
      const deliveryDayStr = deliveryDate.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short'
      });

      deliveryDisplay = deliveryDayStr.replace(
        ',', ' <span class="mobile-text Date">,'
      ) + '</span>';
    }

    el.innerHTML = `
      <span class="stock-available-text">In Stock</span>
      <span> for Delivery By </span>
      <span class="Date">${deliveryDisplay}</span>
    `;
  });
}



});

