import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { SVCS_COMPANY_INFO } from '../../data/projectsData';
import { openWhatsApp, openMapDirections } from '../../services/contactService';
import { submitLead, isLeadCaptureEnabled } from '../../services/leadService';
import { isValidIndianMobile, isValidEmail, normalizeIndianMobile } from '../../utils/validation';
import { useLanguage } from '../../i18n/LanguageContext';
import { ContactButtons } from '../../components/common/ContactButtons/ContactButtons';
import { Icon } from '../../components/Icon/Icon';
import styles from './CustomerScreen.styles';

const errorStyle = { color: '#DC2626', fontSize: 12, marginTop: -6, marginBottom: 10, marginLeft: 4 };
const inputErrorStyle = { borderColor: '#DC2626' };

export const CustomerScreen = () => {
  const { t } = useLanguage();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState("SVC's Royal Residency (1641 Sft)");
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [leadText, setLeadText] = useState('');

  const interestOptions = [
    "SVC's Royal Residency (1641 Sft)",
    "SVC's Royal Residency (1632 Sft)",
    "SVC's Royal Residency (1164 Sft)",
    '40/60 Land Partnership',
    'Site Visit Booking',
    'General Inquiry',
  ];

  const validate = () => {
    const next = {};
    if (!customerName.trim()) next.name = t('error.nameRequired');
    if (!isValidIndianMobile(phone)) next.phone = t('error.phoneInvalid');
    if (!isValidEmail(email)) next.email = t('error.emailInvalid');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const mobile = normalizeIndianMobile(phone);
    const text = [
      '*Customer Inquiry - Sri Venkateswara Constructions*',
      '------------------------------------',
      `*Name:* ${customerName.trim()}`,
      `*Phone:* +91 ${mobile}`,
      `*Email:* ${email.trim() || 'Not provided'}`,
      `*Interested In:* ${interest}`,
      `*Message:* ${message.trim() || 'Please call me with project brochure and pricing.'}`,
      '------------------------------------',
    ].join('\n');

    // Save the lead first (if configured) so it is not lost if WhatsApp isn't sent
    submitLead('customer_inquiry', {
      name: customerName.trim(),
      phone: mobile,
      email: email.trim(),
      interest,
      message: message.trim(),
    });

    openWhatsApp(text);
    setLeadText(text);
    setSubmitted(true);
  };

  const resetForm = () => {
    setSubmitted(false);
    setMessage('');
    setErrors({});
  };

  const clearError = (field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('contact.title')}</Text>
        <Text style={styles.headerSubtitle}>{t('contact.subtitle')}</Text>
      </View>

      {/* Owner & Executive Office Card */}
      <View style={styles.ownerCard}>
        <View style={styles.ownerTopRow}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>SVCS</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.ownerName}>{SVCS_COMPANY_INFO.name}</Text>
            <Text style={styles.ownerDesignation}>{t('contact.leadership')}</Text>
            <Text style={styles.ownerPartner}>{SVCS_COMPANY_INFO.managingPartner}</Text>
          </View>
        </View>

        <View style={styles.ownerDivider} />

        {/* Quick Connect Actions using common ContactButtons */}
        <ContactButtons whatsAppLabel={t('contact.chatWhatsApp')} callLabel={t('contact.callOffice')} />
      </View>

      {/* Customer Entry Form */}
      <View style={styles.formCard}>
        <Text style={styles.formTitle}>{t('contact.formTitle')}</Text>
        <Text style={styles.formSub}>{t('contact.formSub')}</Text>

        {submitted ? (
          <View style={styles.successBox}>
            <Text style={styles.successIcon}>✓</Text>
            <Text style={styles.successHeading}>{t('contact.doneTitle')}</Text>
            <Text style={styles.successSub}>{t('contact.doneSub', { name: customerName.trim() })}</Text>
            {isLeadCaptureEnabled() ? (
              <Text style={[styles.successSub, { marginTop: 6 }]}>{t('contact.doneSaved')}</Text>
            ) : null}
            <TouchableOpacity style={styles.sendAnotherBtn} onPress={() => openWhatsApp(leadText)}>
              <Text style={styles.sendAnotherText}>{t('contact.reopen')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.sendAnotherBtn, { marginTop: 8 }]} onPress={resetForm}>
              <Text style={styles.sendAnotherText}>{t('contact.another')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <TextInput
              style={[styles.input, errors.name && inputErrorStyle]}
              placeholder={t('contact.name')}
              placeholderTextColor="#8E9A93"
              value={customerName}
              onChangeText={(v) => {
                setCustomerName(v);
                clearError('name');
              }}
            />
            {errors.name ? <Text style={errorStyle}>{errors.name}</Text> : null}

            <TextInput
              style={[styles.input, errors.phone && inputErrorStyle]}
              placeholder={t('contact.phone')}
              placeholderTextColor="#8E9A93"
              keyboardType="phone-pad"
              maxLength={16}
              value={phone}
              onChangeText={(v) => {
                setPhone(v);
                clearError('phone');
              }}
            />
            {errors.phone ? <Text style={errorStyle}>{errors.phone}</Text> : null}

            <TextInput
              style={[styles.input, errors.email && inputErrorStyle]}
              placeholder={t('contact.email')}
              placeholderTextColor="#8E9A93"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(v) => {
                setEmail(v);
                clearError('email');
              }}
            />
            {errors.email ? <Text style={errorStyle}>{errors.email}</Text> : null}

            <Text style={styles.inputSectionLabel}>{t('contact.interest')}</Text>
            <View style={styles.interestChipsGrid}>
              {interestOptions.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.interestChip,
                    interest === opt && styles.interestChipActive,
                  ]}
                  onPress={() => setInterest(opt)}
                >
                  <Text
                    style={[
                      styles.interestChipText,
                      interest === opt && styles.interestChipTextActive,
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder={t('contact.message')}
              placeholderTextColor="#8E9A93"
              multiline
              numberOfLines={3}
              value={message}
              onChangeText={setMessage}
            />

            <TouchableOpacity
              style={styles.submitLeadButton}
              onPress={handleSubmit}
              activeOpacity={0.88}
            >
              <Text style={styles.submitLeadText}>{t('contact.submit')}</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Office Address & Location Card */}
      <View style={styles.officeCard}>
        <View style={styles.officeHeaderRow}>
          <Text style={styles.officeCardTitle}>
            <Icon name="office" gap color="#178050" />
            {t('contact.office')}
          </Text>
          <TouchableOpacity onPress={openMapDirections}>
            <Text style={styles.directionsLink}>{t('contact.directions')}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.addressLine}>{SVCS_COMPANY_INFO.address}</Text>
        <Text style={styles.landmarkLine}>
          {t('contact.landmark')}: {SVCS_COMPANY_INFO.landmark}
        </Text>

        <View style={styles.timingsRow}>
          <Text style={styles.timingLabel}>{t('contact.hours')}</Text>
          <Text style={styles.timingValue}>{SVCS_COMPANY_INFO.workingHoursWeekday}</Text>
          <Text style={styles.timingValue}>{SVCS_COMPANY_INFO.workingHoursSunday}</Text>
        </View>

        <View style={styles.contactDetailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>{t('contact.directLine')}</Text>
            <Text style={styles.detailValue}>{SVCS_COMPANY_INFO.phoneDisplay}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>{t('contact.emailLabel')}</Text>
            <Text style={styles.detailValue}>{SVCS_COMPANY_INFO.email}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default CustomerScreen;
