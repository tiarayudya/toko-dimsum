import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import Input from '../../components/ui/Input.jsx';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { customerInfoSchema } from '../../lib/validators.js';

export default function DataPemesanPage() {
  const navigate = useNavigate();
  const { customerInfo, setCustomerInfo, totalItems } = useCart();

  useEffect(() => {
    if (totalItems === 0) {
      navigate('/', { replace: true });
    }
  }, [totalItems, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(customerInfoSchema),
    defaultValues: {
      name: customerInfo.name || '',
      phone: customerInfo.phone || '',
    },
  });

  const onSubmit = (data) => {
    setCustomerInfo({
      name: data.name.trim(),
      phone: data.phone.trim(),
    });
    navigate('/checkout');
  };

  return (
    <div className="min-h-[100dvh] bg-cream flex flex-col">
      <div className="max-w-[560px] w-full mx-auto flex-1 flex flex-col bg-cream">
        {/* Header merah bata */}
        <header className="bg-primary text-white px-5 pt-5 pb-10 md:rounded-b-card">
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Kembali ke menu"
            className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center hover:bg-white/10 transition"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>

          <h1 className="text-2xl font-bold leading-snug mt-2">
            Isi data dulu
            <br />
            sebelum checkout
          </h1>
          <p className="text-sm text-white/90 mt-2">
            Nama dan nomor WA dipakai staff untuk menghubungimu soal pesanan.
          </p>
        </header>

        {/* Form body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex-1 bg-cream rounded-t-[24px] -mt-5 px-5 pt-6 pb-6 flex flex-col justify-between"
        >
          <div className="space-y-4">
            <Input
              id="customer-name"
              label="Nama"
              placeholder="Nama kamu"
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              id="customer-phone"
              label="Nomor WhatsApp"
              type="tel"
              inputMode="numeric"
              placeholder="08XXXX"
              error={errors.phone?.message}
              {...register('phone')}
            />

            <Card className="flex items-center gap-3 mt-2">
              <ShoppingCart className="w-5 h-5 text-primary shrink-0" />
              <span className="text-sm font-medium text-ink">
                {totalItems} item di keranjang
              </span>
            </Card>
          </div>

          <div className="pt-6 pb-[env(safe-area-inset-bottom)]">
            <Button type="submit" className="w-full">
              Lanjut ke Checkout
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
