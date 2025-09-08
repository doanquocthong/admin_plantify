// async function fetchData(apiEndpoint, tableId, fields) {
//   try {
//     const res = await fetch(apiEndpoint, {
//       method: "GET",
//       mode: "cors",
//       headers: {
//         "Accept": "application/json",
//         "Content-Type": "application/json",
//         "ngrok-skip-browser-warning": "true"
//       }
//     });

//     const text = await res.text();
//     let data;
//     try { data = JSON.parse(text); } 
//     catch (err) { console.error("Không parse được JSON:", err); return; }

//     const tableBody = document.getElementById(tableId);
//     if (tableBody) {
//       tableBody.innerHTML = "";
//       if (data.length === 0) {
//         tableBody.innerHTML = `<tr><td colspan="${fields.length + 1}" class="text-center">Không có dữ liệu</td></tr>`;
//       } else {
//         data.forEach(item => {
//           let row = "<tr>";
//           fields.forEach(f => row += `<td>${item[f] ?? ""}</td>`);
//           row += `
//             <td>
//               <button class="btn btn-sm btn-primary">Sửa</button>
//               <button class="btn btn-sm btn-danger">Xóa</button>
//             </td>
//           `;
//           row += "</tr>";
//           tableBody.innerHTML += row;
//         });
//       }
//     }
//   } catch (err) {
//     console.error("Fetch error:", err);
//   }
// }
