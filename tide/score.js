// Absolute cue times in seconds. No mutable emitter arrays or delayed messages.
export const chapters=[
  [0,'Yêu cầu','Request','Nhận mô tả'],
  [5,'Kế hoạch','Plan','Đặt điểm neo'],
  [11,'Dựng cảnh','Build','Lắp các lớp hiệu ứng'],
  [22,'Tinh chỉnh','Refine','Phối màu và ánh sáng'],
  [30,'Chạy thử','Test','Xoay góc nhìn'],
  [38,'Kết quả','Result','Frost Aura']
]
export const end=48
const cues=[
  [0,1,'Tạo một Aura băng xanh với vòng ma thuật, tinh thể bay và những vệt sáng chuyển động quanh nhân vật.'],
  [3.3,0,'Bắt đầu từ dáng đứng của nhân vật nhé.'],
  [5,0,'Mình đặt tâm vòng tròn ngay dưới chân. Tám điểm neo sẽ định vị quỹ đạo tinh thể.'],
  [8.3,0,'Tiếp theo là hạt sáng, các dải năng lượng và một vòng ấn sau lưng.'],
  [11,0,'Vẽ hai vòng ma thuật xoay ngược chiều trên mặt đất.'],
  [14,0,'Đưa từng cụm tinh thể lên quỹ đạo.'],
  [17,0,'Thêm hạt băng bay lên và hai dải sáng quấn quanh người.'],
  [19.4,0,'Dựng vòng ấn sau lưng để làm nổi bật nhân vật.'],
  [22,1,'Tăng độ sáng, chuyển sang xanh lạnh và cho tinh thể xoay nhanh hơn.'],
  [24.4,0,'Mình đã tăng tốc quỹ đạo và thêm hai dải sáng. Các hạt băng cũng bay theo đường xoắn.'],
  [27.6,0,'Bạn có thể mở Tùy chỉnh để thử màu và bán kính khác.'],
  [30,1,'Cho mình xem từ các góc khác nhé.'],
  [31.8,0,'Đây là một vòng xoay quanh nhân vật. Kéo ngang trên cảnh để tự chọn góc nhìn.'],
  [35.2,0,'Tạm dừng và bật Kỹ thuật để xem khung nhân vật cùng quỹ đạo.'],
  [38,0,'Frost Aura · Toàn cảnh'],
  [40.5,0,'Thử kéo thanh thời gian về lúc dựng vòng ấn để thấy từng lớp kết hợp với nhau.']
]
export function evaluate(t,reduced){
  const index=chapters.findLastIndex(([at])=>t>=at)
  const log=[]
  for(let i=0;i<cues.length;i++){
    const [at,user,copy]=cues[i]
    if(t<at)break
    const seconds=Math.min(copy.length/35,(cues[i+1]?.[0]??end)-at-.25)
    const letters=reduced?copy.length:Math.floor((t-at)/seconds*copy.length)+1
    log.push({user,copy:copy.slice(0,letters),typing:letters<copy.length})
  }
  return {index,log}
}
