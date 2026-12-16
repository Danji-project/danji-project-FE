import { useEffect, useMemo, useRef, useState } from "react";
import { IoCamera } from "react-icons/io5";
import { useNavigate } from "react-router";
import PasswordFields from "@/components/auth/PasswordFields";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import InputField from "@/components/common/input-field/InputField";
import Popup from "@/components/common/popup/Popup";
import Avatar from "@/components/community/Avatar";
import { useMyInfo, type MyInfo } from "@/hooks/useMyInfo";
import { useUpdateProfile } from "@/hooks/useProfile";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage } from "@/utils/apiError";
import {
  VALIDATION_MESSAGE,
  isName,
  isNickname,
  isPassword,
  isPhoneNumber,
  onlyDigits,
} from "@/utils/validators";
import styles from "./ProfileEdit.module.scss";

/** 프로필 사진 최대 크기 (서버 업로드 제한을 모르므로 보수적으로) */
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Figma `프로필 수정진입`, `수정완료(이메일 수정불가)`
const ProfileEdit = () => {
  const { data: me } = useMyInfo(true);
  if (!me) return <PageLayout header={<Header title="프로필 수정" />}>{null}</PageLayout>;
  return <ProfileForm me={me} />;
};

const ProfileForm = ({ me }: { me: MyInfo }) => {
  const navigate = useNavigate();
  const updateProfile = useUpdateProfile();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(me.name);
  const [nickname, setNickname] = useState(me.nickname);
  const [phone, setPhone] = useState(me.phoneNumber ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [popup, setPopup] = useState<{ title: string; done?: boolean } | null>(null);

  const preview = useMemo(() => (image ? URL.createObjectURL(image) : null), [image]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  // 비밀번호는 비워 두면 바꾸지 않는다
  const passwordValid = password === "" ? confirm === "" : isPassword(password) && confirm === password;
  const valid = isName(name) && isNickname(nickname) && isPhoneNumber(phone) && passwordValid;
  const changed =
    name !== me.name ||
    nickname !== me.nickname ||
    phone !== (me.phoneNumber ?? "") ||
    password !== "" ||
    image !== null;

  const pickImage = (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      setPopup({ title: "5MB 이하 사진만 올릴 수 있어요." });
      return;
    }
    setImage(file);
  };

  const submit = () => {
    if (!valid || !changed) return;
    updateProfile.mutate(
      {
        request: { name: name.trim(), nickname: nickname.trim(), phoneNumber: phone, password: password || null },
        image,
      },
      {
        onSuccess: () => setPopup({ title: "프로필을 수정했어요.", done: true }),
        onError: (e) => setPopup({ title: getErrorMessage(e) }),
      }
    );
  };

  return (
    <PageLayout
      header={<Header title="프로필 수정" />}
      footer={
        <BottomCta>
          <Button onClick={submit} disabled={!valid || !changed || updateProfile.isPending}>
            저장하기
          </Button>
        </BottomCta>
      }
    >
      <div className={styles["profile-edit"]}>
        <button
          type="button"
          className={styles["profile-edit__avatar"]}
          onClick={() => fileRef.current?.click()}
          aria-label="프로필 사진 바꾸기"
        >
          <Avatar src={preview ?? me.fileId} size={64} />
          <span className={styles["profile-edit__camera"]}>
            <IoCamera aria-hidden="true" />
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            pickImage(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        <InputField label="이메일" value={me.email} disabled helperText="이메일은 수정할 수 없어요." />
        <InputField
          label="이름"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={10}
          autoComplete="name"
          errorText={name && !isName(name) ? VALIDATION_MESSAGE.NAME : undefined}
        />
        <InputField
          label="닉네임"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={10}
          errorText={nickname && !isNickname(nickname) ? VALIDATION_MESSAGE.NICKNAME : undefined}
        />
        <InputField
          label="휴대폰 번호"
          value={phone}
          onChange={(e) => setPhone(onlyDigits(e.target.value))}
          inputMode="numeric"
          maxLength={11}
          autoComplete="tel"
          errorText={phone && !isPhoneNumber(phone) ? VALIDATION_MESSAGE.PHONE : undefined}
        />

        <div className={styles["profile-edit__password"]}>
          <p>비밀번호를 바꿀 때만 입력해 주세요.</p>
          <PasswordFields
            password={password}
            confirm={confirm}
            onPasswordChange={setPassword}
            onConfirmChange={setConfirm}
            labelPrefix="새 "
          />
        </div>
      </div>

      <Popup
        open={popup !== null}
        title={popup?.title ?? ""}
        onConfirm={() => {
          if (popup?.done) navigate("/my-page", { replace: true });
          setPopup(null);
        }}
      />
    </PageLayout>
  );
};

export default ProfileEdit;
