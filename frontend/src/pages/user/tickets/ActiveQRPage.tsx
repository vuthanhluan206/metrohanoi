import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ticketApi } from '../../../api/ticket.api';
import { QRCodeSVG } from 'qrcode.react';

interface ActiveTicket {
  id?: number;
  qr_code?: string;
  ticket_type_name?: string;
  expires_at?: string;
  line_name?: string;
  purchase_price?: number | string;
}

interface ActiveTicketApiResponse {
  success?: boolean;
  data?: ActiveTicket | ActiveTicket[];
}

export default function QRPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tickets, setTickets] = useState<ActiveTicket[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ticketApi
      .getActiveQR()
      .then((res: { data?: ActiveTicketApiResponse }) => {
        const data = res.data?.data;
        const ticketArray = Array.isArray(data) ? data : data ? [data] : [];
        setTickets(ticketArray);

        const clickedTicketId = searchParams.get('ticket_id');
        if (clickedTicketId && ticketArray.length > 0) {
          const targetIndex = ticketArray.findIndex(t => String(t.id) === String(clickedTicketId));
          if (targetIndex !== -1) {
            setCurrentIndex(targetIndex);
          }
        }
      })
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, [searchParams]);

  const handleNext = () => {
    if (currentIndex < tickets.length - 1) setCurrentIndex(prev => prev + 1);
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
  };

  const ticket = tickets[currentIndex];

  return (
    <div className="min-h-dvh bg-gray-200 flex justify-center items-center">
      <div className="w-full max-w-3xl lg:max-w-5xl min-h-dvh bg-white flex flex-col relative pb-6 shadow-2xl">
        <div className="bg-[#ff5a00] text-white px-4 py-3 flex justify-between items-center shadow-sm z-10 rounded-b-md">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(-1)} className="p-1 hover:bg-black/10 rounded-full cursor-pointer">
              <ArrowLeft size={18} />
            </button>
            <span className="font-bold text-sm">Tuyến 3.1</span>
          </div>
          <span className="font-bold text-sm">Nhổn - Ga Hà Nội</span>
        </div>

        <div className="flex-1 px-3 sm:px-5 pt-3 sm:pt-6 flex flex-col items-center relative">
          <>
              <div className="flex items-center justify-center gap-6 mb-2 sm:mb-4 w-full">
                <div className="flex items-center text-primary font-bold text-lg">
                  <span className="text-red-500 text-3xl font-black mr-1 tracking-tighter">M</span>
                  <div className="flex flex-col leading-none">
                    <span className="text-[10px]">HANOI</span>
                    <span>METRO</span>
                  </div>
                </div>
                <span className="text-blue-800 font-bold text-2xl italic tracking-wider">VISA</span>
              </div>

              {loading ? (
                <div className="py-20 text-gray-400 font-medium">Đang tải mã QR vé...</div>
              ) : tickets.length === 0 || !ticket ? (
                <div className="py-16 text-center w-full">
                  <p className="text-gray-500 font-bold text-base">Không tìm thấy vé đang kích hoạt</p>
                  <button
                    onClick={() => navigate('/user/tickets/buy')}
                    className="mt-4 px-5 py-2.5 bg-primary text-white font-bold rounded-xl text-sm shadow-md cursor-pointer"
                  >
                    Mua vé ngay
                  </button>
                </div>
              ) : (() => {
                  const qrValue = ticket.qr_code || `TK${String(ticket.id).padStart(7, '0')}`;
                  const codeStr = ticket.id ? `TK${String(ticket.id).padStart(7, '0')}` : '---';

                  return (
                    <div className="w-full flex flex-col items-center">
                      <div className="flex items-center w-full justify-between mb-2 sm:mb-4">
                        <button onClick={handlePrev} disabled={currentIndex === 0} className={`p-2 rounded-full ${currentIndex === 0 ? 'text-gray-200' : 'text-gray-600 hover:bg-gray-100 cursor-pointer'}`}><ChevronLeft size={28} /></button>
                        <div className="w-56 max-w-full aspect-square min-w-0 bg-white p-3 rounded-xl shadow-md border border-gray-100 flex items-center justify-center"><QRCodeSVG value={qrValue} size={196} className="w-full h-auto" title="Mã QR vé" /></div>
                        <button onClick={handleNext} disabled={currentIndex === tickets.length - 1} className={`p-2 rounded-full ${currentIndex === tickets.length - 1 ? 'text-gray-200' : 'text-gray-600 hover:bg-gray-100 cursor-pointer'}`}><ChevronRight size={28} /></button>
                      </div>
                      {tickets.length > 1 && <div className="text-xs font-bold text-primary mb-2">Vé {currentIndex + 1} / {tickets.length}</div>}
                      <p className="text-gray-400 text-xs text-center px-4 mb-3 sm:mb-6">Áp mã này vào cổng xoay. Không đưa mã cho người khác.</p>
                      <div className="w-full max-w-md text-sm flex flex-col gap-2 sm:gap-3.5 sm:mt-2">
                        <div className="text-center font-bold text-base text-gray-800 mb-1">{ticket.ticket_type_name || 'Vé đi tàu'}</div>
                        <div className="flex justify-between items-center"><span className="text-gray-500">Mã vé</span><span className="font-bold text-gray-800">{codeStr}</span></div>
                        <div className="flex justify-between items-center"><span className="text-gray-500">Ngày hết hạn</span><span className="font-bold text-[#ff5a00]">{ticket.expires_at ? new Date(ticket.expires_at).toLocaleDateString('vi-VN') : 'Trong ngày'}</span></div>
                        <div className="flex justify-between items-start"><span className="text-gray-500 w-1/3">Tuyến áp dụng</span><span className="font-medium text-gray-800 text-right w-2/3 leading-snug">{ticket.line_name || 'Tuyến 3.1 Nhổn - Ga Hà Nội'}</span></div>
                      </div>
                    </div>
                  );
                })()}
          </>
        </div>

        <div className="px-5 mt-auto flex gap-3 pt-3 sm:pt-6">
          <button onClick={() => navigate(-1)} className="flex-1 py-3.5 bg-white border border-gray-200 text-gray-600 rounded-xl font-bold shadow-sm hover:bg-gray-50 cursor-pointer">Trở về</button>
          <button onClick={() => navigate('/user/tickets/buy')} className="flex-1 py-3.5 bg-primary text-white rounded-xl font-bold shadow-lg shadow-emerald-200 cursor-pointer">Mua thêm vé</button>
        </div>
      </div>
    </div>
  );
}