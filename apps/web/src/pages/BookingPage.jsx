import React, { useState } from "react";
// Giả lập router link/navigate cho UI test
import { Link, useNavigate } from "react-router-dom";

// Lucide Icons
import {
  Minus,
  Plus,
  Copy,
  Check,
  CreditCard,
  Wallet,
  Users,
  Bed,
  ConciergeBell,
  AlertCircle,
} from "lucide-react";

// shadcn/ui components
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

// --- MOCK UTILS & DATA (Thay thế cho @/lib/store & backend) ---
const fmtVND = (amount) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    amount
  );

const fmtDate = (dateStr) => {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  return date.toLocaleDateString("vi-VN");
};

const nights = (checkIn, checkOut) => {
  const d1 = new Date(checkIn);
  const d2 = new Date(checkOut);
  const diffTime = Math.abs(d2 - d1);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
};

// Dữ liệu giả lập thông tin phòng & lượt đặt (thay cho location.state)
const MOCK_STATE = {
  room: {
    code: "P.201",
    price: 750000,
    typeName: "Phòng Deluxe Hướng Núi",
  },
  checkIn: "2026-08-10",
  checkOut: "2026-08-12",
  guests: 2,
};

// Dữ liệu giả lập danh sách dịch vụ (thay cho PocketBase collection 'services')
const MOCK_SERVICES = [
  {
    id: "svc-1",
    name: "Cho thuê xe máy (Tay ga)",
    price: 150000,
    unit: "chiếc/ngày",
    perDay: true,
    image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=150&auto=format&fit=crop&q=60",
  },
  {
    id: "svc-2",
    name: "Thưởng thức Bữa sáng theo suất",
    price: 50000,
    unit: "suất/ngày",
    perDay: true,
    image: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=150&auto=format&fit=crop&q=60",
  },
  {
    id: "svc-3",
    name: "Tiệc BBQ ngoài trời",
    price: 300000,
    unit: "gói",
    perDay: false,
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=150&auto=format&fit=crop&q=60",
  },
];

// Component giả lập Layout bao quanh
const SiteLayout = ({ children }) => (
  <div className="min-h-screen bg-background text-foreground">
    <header className="border-b py-4 px-6 flex justify-between items-center bg-card">
      <span className="font-extrabold text-lg text-primary">Núi Homestay</span>
      <Link to="/" className="text-sm font-medium hover:underline">
        Trang chủ
      </Link>
    </header>
    <main>{children}</main>
  </div>
);

export default function BookingPage() {
  const nav = useNavigate();
  const st = MOCK_STATE;

  const [services] = useState(MOCK_SERVICES);
  const [qty, setQty] = useState({});
  const [copied, setCopied] = useState(false);
  const [info, setInfo] = useState({
    guestName: "Nguyễn Văn A",
    guestPhone: "0901234567",
    guestEmail: "nguyenvana@gmail.com",
    guestAddress: "Thành phố Huế",
    note: "Cho mình phòng tầng cao thoáng mát.",
  });
  const [pay, setPay] = useState("cash");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const roomPrice = st.room.price;
  const roomTypeName = st.room.typeName;

  const n = nights(st.checkIn, st.checkOut);
  const roomTotal = roomPrice * n;

  const svcDetail = services
    .map((s) => ({ ...s, count: qty[s.id] || 0 }))
    .filter((s) => s.count > 0)
    .map((s) => ({
      name: s.name,
      count: s.count,
      unitPrice: s.price,
      amount: s.price * s.count * (s.perDay ? n : 1),
    }));

  const svcTotal = svcDetail.reduce((a, s) => a + s.amount, 0);
  const total = roomTotal + svcTotal;

  const bump = (id, d) =>
    setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] || 0) + d) }));

  const copySTK = () => {
    navigator.clipboard?.writeText("035120003566");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const submit = async () => {
    setErr("");
    if (!info.guestName || !info.guestPhone || !info.guestEmail || !info.guestAddress) {
      return setErr("Vui lòng điền đầy đủ các trường bắt buộc (*).");
    }

    setSaving(true);
    // Giả lập thời gian gửi request
    setTimeout(() => {
      setSaving(false);
      alert("Xác nhận thành công! Chuyển hướng tới trang thành công...");
      nav("/success/mock-booking-id");
    }, 1000);
  };

  return (
    <SiteLayout>
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold text-center mb-8">
          Thông tin đặt phòng
        </h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* CỘT TRÁI: DỊCH VỤ, THÔNG TIN & THANH TOÁN */}
          <div className="lg:col-span-2 space-y-6">
            {/* CARD 1: LỰA CHỌN DỊCH VỤ */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2 text-primary">
                  <ConciergeBell className="w-5 h-5" /> Lựa chọn dịch vụ
                </CardTitle>
                <CardDescription>
                  Chọn thêm dịch vụ đi kèm để nâng cao trải nghiệm lưu trú
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {services.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 border rounded-lg gap-4 bg-card hover:bg-accent/5 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {s.image ? (
                        <img
                          src={s.image}
                          alt={s.name}
                          className="w-16 h-16 rounded-md object-cover shrink-0 border"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-md bg-muted shrink-0 border flex items-center justify-center text-xs text-muted-foreground">
                          Không ảnh
                        </div>
                      )}

                      <div>
                        <p className="font-semibold">{s.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {fmtVND(s.price)} / {s.unit}
                          {s.perDay && (
                            <Badge variant="outline" className="ml-2 text-xs">
                              x {n} ngày
                            </Badge>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 rounded-full"
                        onClick={() => bump(s.id, -1)}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </Button>
                      <span className="w-8 text-center font-semibold text-sm">
                        {qty[s.id] || 0}
                      </span>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 rounded-full"
                        onClick={() => bump(s.id, 1)}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* CARD 2: ĐIỀN THÔNG TIN ĐẶT PHÒNG */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2 text-primary">
                  <Users className="w-5 h-5" /> Điền thông tin đặt phòng
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="guestName">Họ và tên *</Label>
                    <Input
                      id="guestName"
                      value={info.guestName}
                      onChange={(e) =>
                        setInfo({ ...info, guestName: e.target.value })
                      }
                      placeholder="Nguyễn Văn A"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="guestPhone">Số điện thoại *</Label>
                    <Input
                      id="guestPhone"
                      value={info.guestPhone}
                      onChange={(e) =>
                        setInfo({ ...info, guestPhone: e.target.value })
                      }
                      placeholder="0901234567"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="guestEmail">Email *</Label>
                    <Input
                      id="guestEmail"
                      type="email"
                      value={info.guestEmail}
                      onChange={(e) =>
                        setInfo({ ...info, guestEmail: e.target.value })
                      }
                      placeholder="example@gmail.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="guestAddress">Địa chỉ *</Label>
                    <Input
                      id="guestAddress"
                      value={info.guestAddress}
                      onChange={(e) =>
                        setInfo({ ...info, guestAddress: e.target.value })
                      }
                      placeholder="Thành phố, Tỉnh thành"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <Label htmlFor="note">Ghi chú thêm</Label>
                  <Textarea
                    id="note"
                    value={info.note}
                    onChange={(e) =>
                      setInfo({ ...info, note: e.target.value })
                    }
                    placeholder="Yêu cầu đặc biệt về phòng, thời gian check-in..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* CARD 3: PHƯƠNG THỨC THANH TOÁN */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2 text-primary">
                  <CreditCard className="w-5 h-5" /> Phương thức thanh toán
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <RadioGroup
                  value={pay}
                  onValueChange={setPay}
                  className="space-y-3"
                >
                  <div
                    className={`flex items-center space-x-3 border p-4 rounded-xl cursor-pointer transition-colors ${
                      pay === "cash"
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                    onClick={() => setPay("cash")}
                  >
                    <RadioGroupItem value="cash" id="pay-cash" />
                    <Label
                      htmlFor="pay-cash"
                      className="cursor-pointer flex items-center gap-2 font-medium"
                    >
                      <Wallet className="w-4 h-4 text-muted-foreground" />
                      Thanh toán khi nhận phòng (Trực tiếp)
                    </Label>
                  </div>

                  <div
                    className={`flex items-center space-x-3 border p-4 rounded-xl cursor-pointer transition-colors ${
                      pay === "transfer"
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                    onClick={() => setPay("transfer")}
                  >
                    <RadioGroupItem value="transfer" id="pay-transfer" />
                    <Label
                      htmlFor="pay-transfer"
                      className="cursor-pointer flex items-center gap-2 font-medium"
                    >
                      <CreditCard className="w-4 h-4 text-muted-foreground" />
                      Chuyển khoản ngân hàng (Thanh toán 100%)
                    </Label>
                  </div>
                </RadioGroup>

                {pay === "transfer" && (
                  <Card className="bg-muted/50 border-dashed border-primary/40 mt-4">
                    <CardContent className="p-4 space-y-2 text-sm">
                      <p className="font-semibold text-primary">
                        Thông tin chuyển khoản thanh toán
                      </p>
                      <div className="grid grid-cols-2 gap-1 text-muted-foreground">
                        <span>Ngân hàng:</span>
                        <span className="font-medium text-foreground">
                          Vietcombank
                        </span>

                        <span>Chủ tài khoản:</span>
                        <span className="font-medium text-foreground">
                          NUI HOMESTAY
                        </span>

                        <span>Số tài khoản:</span>
                        <span className="font-medium text-foreground flex items-center gap-2">
                          0351 2000 3566
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={copySTK}
                          >
                            {copied ? (
                              <Check className="w-3.5 h-3.5 text-green-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </Button>
                        </span>

                        <span>Số tiền thanh toán:</span>
                        <span className="font-bold text-primary">
                          {fmtVND(total)}
                        </span>

                        <span>Nội dung CK:</span>
                        <span className="font-medium text-foreground">
                          {info.guestPhone || "SDT"} {st.room.code}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </div>

          {/* CỘT PHẢI: TÓM TẮT ĐẶT PHÒNG */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20 shadow-md">
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-xl">Chi tiết đặt phòng</CardTitle>
                <Badge variant="secondary" className="w-fit mx-auto mt-1">
                  <Bed className="w-3.5 h-3.5 mr-1" /> Phòng {st.room.code}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <Row l="Loại phòng" v={roomTypeName} />
                <Row l="Nhận phòng" v={fmtDate(st.checkIn)} />
                <Row l="Trả phòng" v={fmtDate(st.checkOut)} />
                <Row l="Thời gian" v={`${n} đêm`} />
                <Row l="Số lượng khách" v={`${st.guests} người`} />

                <Separator className="my-2" />

                <Row l="Giá phòng / đêm" v={fmtVND(roomPrice)} />
                <Row l="Tiền phòng tạm tính" v={fmtVND(roomTotal)} />

                {svcDetail.length > 0 && (
                  <>
                    <Separator className="my-2" />
                    <p className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                      Dịch vụ bổ sung
                    </p>
                    {svcDetail.map((s) => (
                      <Row
                        key={s.name}
                        l={`${s.name} (x${s.count})`}
                        v={fmtVND(s.amount)}
                      />
                    ))}
                  </>
                )}

                <Separator className="my-3" />

                <div className="flex justify-between items-baseline pt-1">
                  <span className="font-bold text-base">Tổng thanh toán</span>
                  <span className="font-extrabold text-xl text-primary">
                    {fmtVND(total)}
                  </span>
                </div>

                {err && (
                  <Alert variant="destructive" className="mt-4 py-2">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                      {err}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>

              <CardFooter className="pt-2">
                <Button
                  onClick={submit}
                  disabled={saving}
                  className="w-full text-base font-semibold py-6 rounded-xl shadow-lg"
                  size="lg"
                >
                  {saving ? "Đang xử lý..." : "Xác nhận đặt phòng"}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}

const Row = ({ l, v }) => (
  <div className="flex justify-between items-center">
    <span className="text-muted-foreground">{l}</span>
    <span className="font-medium text-right">{v}</span>
  </div>
);