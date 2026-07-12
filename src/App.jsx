import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [rooms, setRooms] = useState([]);
  const [roomNumber, setRoomNumber] = useState('');
  const [type, setType] = useState('Phòng đơn');
  const [price, setPrice] = useState('');

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = () => {
    axios.get('http://localhost:3001/rooms')
      .then((response) => setRooms(response.data))
      .catch((error) => console.error("Lỗi lấy dữ liệu:", error));
  };

  const handleAddRoom = (e) => {
    e.preventDefault();
    if (!roomNumber || !price) {
      alert("Vui lòng nhập đầy đủ số phòng và giá phòng!");
      return;
    }

    const newRoom = {
      roomNumber: roomNumber,
      type: type,
      price: Number(price),
      status: "Trống"
    };

    axios.post('http://localhost:3001/rooms', newRoom)
      .then(() => {
        alert("Thêm phòng thành công!");
        fetchRooms();
        setRoomNumber('');
        setPrice('');
      })
      .catch((error) => console.error("Lỗi khi thêm phòng:", error));
  };

  const handleDeleteRoom = (id, roomNum) => {
    const confirmDelete = window.confirm(`Bạn có chắc chắn muốn xóa phòng ${roomNum} không?`);
    if (confirmDelete) {
      axios.delete(`http://localhost:3001/rooms/${id}`)
        .then(() => {
          alert("Xóa phòng thành công!");
          fetchRooms();
        })
        .catch((error) => console.error("Lỗi khi xóa phòng:", error));
    }
  };

  // 1. HÀM XỬ LÝ CẬP NHẬT TRẠNG THÁI (UPDATE)
  const handleToggleStatus = (id, currentStatus) => {
  let newStatus = '';
  
  // Logic chuyển đổi vòng tròn 3 trạng thái
  if (currentStatus === 'Trống') {
    newStatus = 'Đang ở';
  } else if (currentStatus === 'Đang ở') {
    newStatus = 'Đang dọn dẹp';
  } else {
    newStatus = 'Trống'; // Nếu đang dọn dẹp thì bấm phát nữa sẽ về Trống
  }

  // Gửi API cập nhật lên Backend
  axios.patch(`http://localhost:3001/rooms/${id}`, { status: newStatus })
    .then(() => {
      fetchRooms(); // Tải lại danh sách sau khi sửa thành công
    })
    .catch((error) => console.error("Lỗi khi cập nhật trạng thái:", error));
};

  return (
    <div style={{ padding: '30px', fontFamily: 'Segoe UI, sans-serif', maxWidth: '950px', margin: '0 auto' }}>
      <h1 style={{ color: '#2c3e50', textAlign: 'center' }}>Hệ Thống Quản Lý Homestay</h1>
      
      {/* FORM THÊM PHÒNG (CREATE) */}
      <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '30px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <h3>Thêm Phòng Mới</h3>
        <form onSubmit={handleAddRoom} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            placeholder="Số phòng (VD: 104)" 
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            style={{ padding: '8px', flex: 1 }}
          />
          <select value={type} onChange={(e) => setType(e.target.value)} style={{ padding: '8px' }}>
            <option value="Phòng đơn">Phòng đơn</option>
            <option value="Phòng đôi">Phòng đôi</option>
            <option value="Phòng gia đình">Phòng gia đình</option>
          </select>
          <input 
            type="number" 
            placeholder="Giá phòng (VNĐ)" 
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            style={{ padding: '8px', flex: 1 }}
          />
          <button type="submit" style={{ padding: '8px 15px', background: '#2980b9', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Thêm Phòng
          </button>
        </form>
      </div>

      {/* BẢNG DANH SÁCH PHÒNG (READ + UPDATE + DELETE) */}
      <h2>Danh sách phòng hiện tại:</h2>
      <table border="1" cellPadding="12" style={{ borderCollapse: 'collapse', width: '100%', textAlign: 'left' }}>
        <thead>
          <tr style={{ backgroundColor: '#34495e', color: 'white' }}>
            <th>Số Phòng</th>
            <th>Loại Phòng</th>
            <th>Giá Phòng (đ)</th>
            <th>Trạng Thái (Click để đổi)</th> {/* Thay đổi tiêu đề để hướng dẫn người dùng */}
            <th>Hành Động</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((room) => (
            <tr key={room.id}>
              <td><strong>{room.roomNumber}</strong></td>
              <td>{room.type}</td>
              <td>{room.price.toLocaleString()}</td>
              <td>
  <button
    onClick={() => handleToggleStatus(room.id, room.status)}
    style={{
      // Logic tự động đổi màu nền theo 3 trạng thái
      background: room.status === 'Trống' ? '#2ecc71' : 
                  room.status === 'Đang ở' ? '#e74c3c' : '#f39c12',
      color: 'white',
      border: 'none',
      padding: '8px 14px',
      borderRadius: '20px',
      fontWeight: 'bold',
      cursor: 'pointer',
      width: '130px', // Nới rộng độ rộng nút ra một chút cho vừa chữ "Đang dọn dẹp"
      textAlign: 'center'
    }}
  >
    {room.status}
  </button>
</td>
              <td>
                <button 
                  onClick={() => handleDeleteRoom(room.id, room.roomNumber)}
                  style={{ background: '#95a5a6', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;