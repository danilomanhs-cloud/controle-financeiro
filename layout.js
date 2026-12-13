import { Bricolage_Grotesque, Figtree } from 'next/font/google';
import './globals.css';

const titulo = Bricolage_Grotesque({ subsets: ['latin'], variable: '--f-titulo' });
const texto = Figtree({ subsets: ['latin'], variable: '--f-texto' });

export const metadata = {
  title: 'Controle financeiro',
  description: 'Entradas, contas fixas e contas do mês em um só lugar.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable}`}>
      <body>{children}</body>
    </html>
  );
}
