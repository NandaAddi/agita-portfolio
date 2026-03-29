import { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Container from "@/common/components/elements/Container";
import PageHeading from "@/common/components/elements/PageHeading";
import { METADATA } from "@/common/constants/metadata";
import AdminDashboard from "@/modules/admin/components/AdminDashboard";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale } = await props.params;
  return {
    title: `Admin Management ${METADATA.exTitle}`,
    description: "Manage your portfolio projects and achievements dynamically.",
  };
}

const AdminPage = async (props: Props) => {
  const { locale } = await props.params;
  setRequestLocale(locale);
  
  return (
    <Container data-aos="fade-up">
      <AdminDashboard />
    </Container>
  );
};

export default AdminPage;
